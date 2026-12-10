import * as FS from '@dr.pogodin/react-native-fs';
import { db } from 'src/configs/database';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';
import { dsBang, FILE_DU_PHONG, KEY_CAI_DAT } from './Backup.api';
import type { IThongKeDuLieu } from './Data.type';

export const getThongKeDuLieuKey = 'getThongKeDuLieu';

/** Dung lượng file (byte), không có => 0 */
const kichThuocFile = async (duongDan: string) => {
  try {
    return (await FS.exists(duongDan)) ? Number((await FS.stat(duongDan)).size) : 0;
  } catch {
    return 0;
  }
};

/**
 * Thống kê dữ liệu trên máy: số bản ghi từng bảng SQLite, dung lượng database (gồm file WAL /
 * journal đang mở) và bản dự phòng trước lần khôi phục gần nhất
 */
export const getThongKeDuLieu = async (): Promise<IThongKeDuLieu> => {
  const dsBangDuLieu = dsBang(db).filter((bang) => bang !== 'sqlite_sequence');
  const soBanGhi = await Promise.all(
    dsBangDuLieu.map(async (bang) => {
      const { rows } = await db.execute(`SELECT COUNT(*) AS soDong FROM "${bang}"`);
      return { bang, soDong: Number(rows[0]?.soDong ?? 0) };
    })
  );

  const duongDanDb = db.getDbPath();
  const [dbChinh, wal, journal, duPhong] = await Promise.all([
    kichThuocFile(duongDanDb),
    kichThuocFile(`${duongDanDb}-wal`),
    kichThuocFile(`${duongDanDb}-journal`),
    kichThuocFile(FILE_DU_PHONG),
  ]);

  return {
    soBanGhi,
    tongBanGhi: soBanGhi.reduce((tong, item) => tong + item.soDong, 0),
    dungLuongDatabase: dbChinh + wal + journal,
    dungLuongDuPhong: duPhong,
  };
};

/**
 * Xoá toàn bộ dữ liệu người dùng: mọi bảng SQLite (1 transaction, đặt lại bộ đếm id), cài đặt
 * tính toán + lần sao lưu (AsyncStorage), bản dự phòng khôi phục. Giữ cài đặt của máy (giao diện,
 * khoá vân tay, che nội dung, thời gian tự khoá). Gọi xong cần khởi động lại app
 */
export const xoaToanBoDuLieu = async () => {
  const dsBangDuLieu = dsBang(db).filter((bang) => bang !== 'sqlite_sequence');
  const coSequence = dsBang(db).includes('sqlite_sequence');
  await db.transaction(async (tx) => {
    await tx.execute('PRAGMA defer_foreign_keys = ON');
    for (const bang of dsBangDuLieu) await tx.execute(`DELETE FROM "${bang}"`);
    if (coSequence) await tx.execute('DELETE FROM sqlite_sequence');
  });
  // Thu hồi dung lượng file database (không chạy được trong transaction)
  await db.execute('VACUUM').catch(() => undefined);

  for (const key of [...KEY_CAI_DAT, ASYNC_STORAGE_KEYS.LAN_SAO_LUU_GAN_NHAT]) {
    await asyncStorage.remove(key);
  }
  await FS.unlink(FILE_DU_PHONG).catch(() => undefined);
};
