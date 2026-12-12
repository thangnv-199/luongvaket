import * as FS from '@dr.pogodin/react-native-fs';
import { open, type DB, type Scalar } from '@op-engineering/op-sqlite';
import DeviceInfo from 'react-native-device-info';
import { db, migrateDatabase, PHIEN_BAN_DU_LIEU } from 'src/configs/database';
import type { ThemeMode } from 'src/configs/theme';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';
import { chonVaDocFile, luuFileQuaHeThong } from 'src/utils/saveFile';
import { getSavedThemeMode, saveThemeMode } from 'src/utils/themeModeStorage';
import { docFileSaoLuu, giaiMaFileSaoLuu, taoFileSaoLuu, tenFileSaoLuu } from '../utils/backup';
import { BANG_DU_LIEU_CHINH, DUOI_FILE_SAO_LUU } from './Backup.enum';
import { bangCuaNhom, ENHOM_DU_LIEU, keyCuaNhom, LENH_GO_LIEN_KET_HONG } from './Data.enum';
import type { IDongDuLieu, IFileSaoLuuDaDoc, INoiDungSaoLuu } from './Backup.type';

/** Cài đặt (AsyncStorage) đưa vào file sao lưu. Không có: trạng thái khoá app, lần sao lưu */
export const KEY_CAI_DAT = [
  ASYNC_STORAGE_KEYS.HIEN_LUONG_MAC_DINH,
  ASYNC_STORAGE_KEYS.VUNG_LUONG,
  ASYNC_STORAGE_KEYS.TANG_LUONG_GIA_DINH,
  ASYNC_STORAGE_KEYS.VAN_DE_BHXH_DA_BO_QUA,
  ASYNC_STORAGE_KEYS.DANH_MUC_DAU_TU,
  ASYNC_STORAGE_KEYS.THU_TU_DANH_MUC_DAU_TU,
  ASYNC_STORAGE_KEYS.TRANG_CHU,
  ASYNC_STORAGE_KEYS.NGAY_NHAN_LUONG,
];

/** Bản dự phòng dữ liệu ngay trước lần khôi phục gần nhất (trong máy), để hoàn tác */
export const FILE_DU_PHONG = `${FS.DocumentDirectoryPath}/truoc_khi_khoi_phuc.${DUOI_FILE_SAO_LUU}`;

/** Các bảng dữ liệu của 1 DB (bỏ bảng hệ thống) */
export const dsBang = (target: DB) =>
  target
    .executeSync(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != 'android_metadata' ORDER BY name"
    )
    .rows.map((row) => String(row.name));

const dsCot = (target: DB, bang: string) =>
  target.executeSync(`PRAGMA table_info("${bang}")`).rows.map((row) => String(row.name));

const docBang = (target: DB, chiBang?: string[]) =>
  Object.fromEntries(
    dsBang(target)
      .filter((bang) => !chiBang || chiBang.includes(bang))
      .map((bang) => [bang, target.executeSync(`SELECT * FROM "${bang}"`).rows as IDongDuLieu[]])
  );

/** Câu INSERT với các cột có ở cả dòng dữ liệu và bảng đích */
const lenhChen = (bang: string, cotBang: string[], dong: IDongDuLieu) => {
  const cot = cotBang.filter((item) => item in dong);
  return {
    sql: `INSERT INTO "${bang}" (${cot.map((item) => `"${item}"`).join(', ')}) VALUES (${cot
      .map(() => '?')
      .join(', ')})`,
    values: cot.map((item) => dong[item] as Scalar),
  };
};

/**
 * Dữ liệu + cài đặt hiện tại của app. dsNhom (sao lưu một phần) => chỉ bảng + key của các nhóm đó,
 * không kèm chế độ giao diện
 */
export const docDuLieuHienTai = async (dsNhom?: ENHOM_DU_LIEU[]): Promise<INoiDungSaoLuu> => {
  const caiDat: INoiDungSaoLuu['caiDat'] = dsNhom
    ? {}
    : { [ASYNC_STORAGE_KEYS.THEME_MODE]: getSavedThemeMode() };
  for (const key of dsNhom ? keyCuaNhom(dsNhom) : KEY_CAI_DAT) {
    const value = await asyncStorage.get(key);
    if (value !== undefined) caiDat[key] = value;
  }
  return { duLieu: docBang(db, dsNhom && bangCuaNhom(dsNhom)), caiDat };
};

const taoNoiDungFile = async (matKhau?: string | null, dsNhom?: ENHOM_DU_LIEU[]) =>
  taoFileSaoLuu({
    noiDung: await docDuLieuHienTai(dsNhom),
    thongTin: {
      taoLuc: new Date().toISOString(),
      phienBanApp: DeviceInfo.getVersion(),
      phienBanDuLieu: PHIEN_BAN_DU_LIEU,
      thietBi: DeviceInfo.getModel(),
      ...(dsNhom ? { dsNhom } : {}),
    },
    matKhau,
  });

/** Bản sao lưu có đủ mọi bảng dữ liệu chính đang có dòng (bảng trống bỏ qua được) */
const duDuLieuChinh = (dsNhom?: ENHOM_DU_LIEU[]) => {
  if (!dsNhom) return true;
  const coTrongFile = bangCuaNhom(dsNhom);
  const coBang = dsBang(db);
  return BANG_DU_LIEU_CHINH.every(
    (bang) =>
      coTrongFile.includes(bang) ||
      !coBang.includes(bang) ||
      !Number(db.executeSync(`SELECT COUNT(*) AS soDong FROM "${bang}"`).rows[0]?.soDong ?? 0)
  );
};

/**
 * Sao lưu: tạo file (mã hoá nếu có mật khẩu) rồi mở hộp thoại lưu file của hệ thống (Files,
 * iCloud Drive, Google Drive...). dsNhom = sao lưu một phần (không truyền => toàn bộ). Lưu xong
 * ghi nhận thời điểm (dùng để nhắc sao lưu) nếu file có đủ dữ liệu chính đang có. Huỷ => null
 */
export const saoLuuDuLieu = async (
  matKhau?: string | null,
  dsNhom?: ENHOM_DU_LIEU[]
): Promise<{ tenFile: string; ghiNhanLanSaoLuu: boolean } | null> => {
  const ghiNhanLanSaoLuu = duDuLieuChinh(dsNhom);
  const tenFile = await luuFileQuaHeThong(
    await taoNoiDungFile(matKhau, dsNhom),
    tenFileSaoLuu(),
    'application/json'
  );
  if (!tenFile) return null;
  if (ghiNhanLanSaoLuu) {
    await asyncStorage.set(ASYNC_STORAGE_KEYS.LAN_SAO_LUU_GAN_NHAT, new Date().toISOString());
  }
  return { tenFile, ghiNhanLanSaoLuu };
};

/** Chọn file sao lưu và đọc phần đầu (chưa giải mã). Huỷ => null; file sai => LoiSaoLuu */
export const chonFileSaoLuu = async (): Promise<IFileSaoLuuDaDoc | null> => {
  const file = await chonVaDocFile();
  return file ? docFileSaoLuu(file.noiDung, PHIEN_BAN_DU_LIEU) : null;
};

/**
 * Đưa dữ liệu bản sao lưu về schema hiện tại: DB tạm chạy migration tới version của bản sao lưu,
 * nạp dữ liệu, chạy tiếp các migration còn lại (dữ liệu cũ được biến đổi như trên máy thật)
 */
const nangCapDuLieu = (noiDung: INoiDungSaoLuu, phienBanDuLieu: number) => {
  const dbTam = open({ name: `khoi_phuc_${Date.now()}.sqlite` });
  try {
    migrateDatabase(dbTam, phienBanDuLieu);
    dbTam.executeSync('BEGIN TRANSACTION');
    dsBang(dbTam).forEach((bang) => {
      const cotBang = dsCot(dbTam, bang);
      // Bảng có sẵn dòng mặc định (vd. thông tin cá nhân id = 1) => thay bằng dữ liệu sao lưu
      dbTam.executeSync(`DELETE FROM "${bang}"`);
      (noiDung.duLieu[bang] ?? []).forEach((dong) => {
        const { sql, values } = lenhChen(bang, cotBang, dong);
        dbTam.executeSync(sql, values);
      });
    });
    dbTam.executeSync('COMMIT');
    migrateDatabase(dbTam);
    return docBang(dbTam);
  } finally {
    dbTam.delete();
  }
};

/**
 * Khôi phục: lưu bản dự phòng toàn bộ dữ liệu hiện tại trong máy (để hoàn tác), nâng dữ liệu sao lưu
 * lên schema hiện tại, xoá + ghi lại các bảng trong 1 transaction (lỗi => giữ nguyên dữ liệu cũ), ghi
 * lại cài đặt. Bản toàn bộ thay mọi bảng; bản một phần (dsNhom) chỉ thay bảng + key của các nhóm đó,
 * dữ liệu khác giữ nguyên (liên kết tới dòng không còn thì gỡ). Gọi xong cần khởi động lại app
 */
export const khoiPhucDuLieu = async (
  noiDung: INoiDungSaoLuu,
  phienBanDuLieu: number,
  { luuDuPhong = true, dsNhom }: { luuDuPhong?: boolean; dsNhom?: ENHOM_DU_LIEU[] } = {}
) => {
  const daNangCap = nangCapDuLieu(noiDung, phienBanDuLieu);
  const chiBang = dsNhom && bangCuaNhom(dsNhom);
  const duLieuMoi = chiBang
    ? Object.fromEntries(Object.entries(daNangCap).filter(([bang]) => chiBang.includes(bang)))
    : daNangCap;
  if (luuDuPhong) await FS.writeFile(FILE_DU_PHONG, await taoNoiDungFile(), 'utf8');

  // Đọc cột trước: không gọi executeSync trên db khi transaction đang mở
  const cotTheoBang = Object.fromEntries(
    Object.keys(duLieuMoi).map((bang) => [bang, dsCot(db, bang)])
  );
  await db.transaction(async (tx) => {
    await tx.execute('PRAGMA defer_foreign_keys = ON');
    for (const bang of Object.keys(duLieuMoi)) {
      const cotBang = cotTheoBang[bang];
      await tx.execute(`DELETE FROM "${bang}"`);
      for (const dong of duLieuMoi[bang]) {
        const { sql, values } = lenhChen(bang, cotBang, dong);
        await tx.execute(sql, values);
      }
    }
    if (dsNhom) for (const lenh of LENH_GO_LIEN_KET_HONG) await tx.execute(lenh);
  });

  if (dsNhom) {
    // Key của nhóm có trong file mà không có giá trị = lúc sao lưu đang để mặc định
    for (const key of keyCuaNhom(dsNhom)) {
      if (key in noiDung.caiDat) await asyncStorage.set(key, noiDung.caiDat[key]);
      else await asyncStorage.remove(key);
    }
    return;
  }
  for (const key of KEY_CAI_DAT) {
    if (key in noiDung.caiDat) await asyncStorage.set(key, noiDung.caiDat[key]);
  }
  const theme = noiDung.caiDat[ASYNC_STORAGE_KEYS.THEME_MODE];
  if (theme === 'light' || theme === 'dark' || theme === 'system') {
    saveThemeMode(theme as ThemeMode);
  }
};

/** Có bản dự phòng (trước lần khôi phục gần nhất) để hoàn tác không */
export const coBanDuPhong = () => FS.exists(FILE_DU_PHONG);

/** Hoàn tác lần khôi phục gần nhất: khôi phục từ bản dự phòng rồi xoá bản dự phòng */
export const hoanTacKhoiPhuc = async () => {
  const daDoc = docFileSaoLuu(await FS.readFile(FILE_DU_PHONG, 'utf8'), PHIEN_BAN_DU_LIEU);
  await khoiPhucDuLieu(await giaiMaFileSaoLuu(daDoc), daDoc.thongTin.phienBanDuLieu, {
    luuDuPhong: false,
  });
  await FS.unlink(FILE_DU_PHONG);
};
