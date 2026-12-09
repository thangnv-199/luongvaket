import { db, queryRows } from 'src/configs/database';
import {
  ILuuMucDongBhxhPayload,
  ILuuQuaTrinhDongBhxhPayload,
  IMucDongBhxh,
  ILuuThongTinBhxhPayload,
  IQuaTrinhDongBhxh,
  IThongTinBhxh,
} from './SocialInsurance.type';

/**
 * Dữ liệu lưu cục bộ bằng SQLite (src/configs/database.ts), không gọi server.
 * Quy ước giống API: hàm dùng cho query có hằng `<tenHam>Key` đặt ngay trên.
 */

//Thông tin sổ BHXH / thẻ BHYT. Chưa nhập lần nào => null
export const getThongTinBhxhKey = 'getThongTinBhxh';
export const getThongTinBhxh = async (): Promise<IThongTinBhxh | null> => {
  const rows = await queryRows<IThongTinBhxh>(
    `SELECT maSoBhxh, noiKcbBanDau, hanTheBhyt, ghiChu, capNhatLuc
     FROM bao_hiem_xa_hoi WHERE id = 1`
  );
  return rows[0] ?? null;
};

//Lưu thông tin sổ/thẻ (thêm mới hoặc ghi đè dòng id = 1)
export const luuThongTinBhxh = async (payload: ILuuThongTinBhxhPayload): Promise<void> => {
  await db.execute(
    `INSERT INTO bao_hiem_xa_hoi (id, maSoBhxh, noiKcbBanDau, hanTheBhyt, ghiChu)
     VALUES (1, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       maSoBhxh = excluded.maSoBhxh, noiKcbBanDau = excluded.noiKcbBanDau,
       hanTheBhyt = excluded.hanTheBhyt, ghiChu = excluded.ghiChu, capNhatLuc = datetime('now')`,
    [payload.maSoBhxh, payload.noiKcbBanDau, payload.hanTheBhyt, payload.ghiChu]
  );
};

const COLUMNS = 'id, noiLamViecId, donVi, batDau, ketThuc, ghiChu, taoLuc, capNhatLuc';

//Toàn bộ quá trình đóng (ít dữ liệu nên lấy hết 1 lần), mới nhất trước (đang đóng lên đầu)
export const getDanhSachQuaTrinhDongKey = 'getDanhSachQuaTrinhDong';
export const getDanhSachQuaTrinhDong = (): Promise<IQuaTrinhDongBhxh[]> =>
  queryRows<IQuaTrinhDongBhxh>(
    `SELECT ${COLUMNS} FROM qua_trinh_dong_bhxh
     ORDER BY batDau DESC, (ketThuc IS NULL) DESC, ketThuc DESC, id DESC`
  );

//Chi tiết 1 giai đoạn đóng. Không có => null
export const getQuaTrinhDongKey = 'getQuaTrinhDong';
export const getQuaTrinhDong = async (id: number): Promise<IQuaTrinhDongBhxh | null> => {
  const rows = await queryRows<IQuaTrinhDongBhxh>(
    `SELECT ${COLUMNS} FROM qua_trinh_dong_bhxh WHERE id = ?`,
    [id]
  );
  return rows[0] ?? null;
};

//Thêm (không có id, kèm mức đóng đầu tiên nếu có) hoặc sửa (có id) giai đoạn đóng
export const luuQuaTrinhDong = async ({
  id,
  mucDongBanDau,
  ...payload
}: ILuuQuaTrinhDongBhxhPayload): Promise<void> => {
  const values = [
    payload.noiLamViecId,
    payload.donVi,
    payload.batDau,
    payload.ketThuc,
    payload.ghiChu,
  ];

  if (id) {
    await db.execute(
      `UPDATE qua_trinh_dong_bhxh SET
         noiLamViecId = ?, donVi = ?, batDau = ?, ketThuc = ?, ghiChu = ?,
         capNhatLuc = datetime('now')
       WHERE id = ?`,
      [...values, id]
    );
    return;
  }

  await db.transaction(async (tx) => {
    const result = await tx.execute(
      `INSERT INTO qua_trinh_dong_bhxh (noiLamViecId, donVi, batDau, ketThuc, ghiChu)
       VALUES (?, ?, ?, ?, ?)`,
      values
    );
    if (mucDongBanDau) {
      await tx.execute(
        'INSERT INTO muc_dong_bhxh (quaTrinhDongId, tuThang, soTien) VALUES (?, ?, ?)',
        [result.insertId!, payload.batDau, mucDongBanDau]
      );
    }
  });
};

//Xoá giai đoạn đóng (kèm các mức đóng)
export const xoaQuaTrinhDong = async (id: number): Promise<void> => {
  await db.transaction(async (tx) => {
    await tx.execute('DELETE FROM muc_dong_bhxh WHERE quaTrinhDongId = ?', [id]);
    await tx.execute('DELETE FROM qua_trinh_dong_bhxh WHERE id = ?', [id]);
  });
};

const COLUMNS_MUC_DONG = 'id, quaTrinhDongId, tuThang, soTien, ghiChu, taoLuc';

//Toàn bộ mức đóng (ít dữ liệu nên lấy hết 1 lần), mới nhất trước
export const getDanhSachMucDongKey = 'getDanhSachMucDong';
export const getDanhSachMucDong = (): Promise<IMucDongBhxh[]> =>
  queryRows<IMucDongBhxh>(
    `SELECT ${COLUMNS_MUC_DONG} FROM muc_dong_bhxh ORDER BY tuThang DESC, id DESC`
  );

//Chi tiết 1 mức đóng. Không có => null
export const getMucDongKey = 'getMucDong';
export const getMucDong = async (id: number): Promise<IMucDongBhxh | null> => {
  const rows = await queryRows<IMucDongBhxh>(
    `SELECT ${COLUMNS_MUC_DONG} FROM muc_dong_bhxh WHERE id = ?`,
    [id]
  );
  return rows[0] ?? null;
};

//Thêm (không có id) hoặc sửa (có id) mức đóng
export const luuMucDong = async ({ id, ...payload }: ILuuMucDongBhxhPayload): Promise<void> => {
  if (id) {
    await db.execute('UPDATE muc_dong_bhxh SET tuThang = ?, soTien = ?, ghiChu = ? WHERE id = ?', [
      payload.tuThang,
      payload.soTien,
      payload.ghiChu,
      id,
    ]);
    return;
  }

  await db.execute(
    'INSERT INTO muc_dong_bhxh (quaTrinhDongId, tuThang, soTien, ghiChu) VALUES (?, ?, ?, ?)',
    [payload.quaTrinhDongId, payload.tuThang, payload.soTien, payload.ghiChu]
  );
};

//Xoá mức đóng
export const xoaMucDong = async (id: number): Promise<void> => {
  await db.execute('DELETE FROM muc_dong_bhxh WHERE id = ?', [id]);
};
