import { db, queryRows } from 'src/configs/database';
import { ILuuThuNhapKhacPayload, IThuNhapKhac } from './Income.type';

const COLUMNS_THU_NHAP_KHAC = 'id, thang, soTien, loai, noiLamViecId, ghiChu, taoLuc, capNhatLuc';

//Toàn bộ thu nhập ngoài lương (ít dữ liệu nên lấy hết 1 lần), mới nhất trước
export const getDanhSachThuNhapKhacKey = 'getDanhSachThuNhapKhac';
export const getDanhSachThuNhapKhac = (): Promise<IThuNhapKhac[]> =>
  queryRows<IThuNhapKhac>(
    `SELECT ${COLUMNS_THU_NHAP_KHAC} FROM thu_nhap_khac ORDER BY thang DESC, id DESC`
  );

//Chi tiết 1 khoản thu nhập ngoài lương. Không có => null
export const getThuNhapKhacKey = 'getThuNhapKhac';
export const getThuNhapKhac = async (id: number): Promise<IThuNhapKhac | null> => {
  const rows = await queryRows<IThuNhapKhac>(
    `SELECT ${COLUMNS_THU_NHAP_KHAC} FROM thu_nhap_khac WHERE id = ?`,
    [id]
  );
  return rows[0] ?? null;
};

//Thêm (không có id) hoặc sửa (có id) thu nhập ngoài lương
export const luuThuNhapKhac = async ({ id, ...payload }: ILuuThuNhapKhacPayload): Promise<void> => {
  const values = [
    payload.thang,
    payload.soTien,
    payload.loai,
    payload.noiLamViecId,
    payload.ghiChu,
  ];

  if (id) {
    await db.execute(
      `UPDATE thu_nhap_khac SET
         thang = ?, soTien = ?, loai = ?, noiLamViecId = ?, ghiChu = ?, capNhatLuc = datetime('now')
       WHERE id = ?`,
      [...values, id]
    );
    return;
  }

  await db.execute(
    'INSERT INTO thu_nhap_khac (thang, soTien, loai, noiLamViecId, ghiChu) VALUES (?, ?, ?, ?, ?)',
    values
  );
};

//Xoá thu nhập ngoài lương
export const xoaThuNhapKhac = async (id: number): Promise<void> => {
  await db.execute('DELETE FROM thu_nhap_khac WHERE id = ?', [id]);
};
