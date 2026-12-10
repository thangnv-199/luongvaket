import { db, queryRows } from 'src/configs/database';
import { ILuuThongTinCaNhanPayload, IThongTinCaNhan } from './Account.type';

/**
 * Dữ liệu lưu cục bộ bằng SQLite (src/configs/database.ts), không gọi server.
 * Quy ước giống API: hàm dùng cho query có hằng `<tenHam>Key` đặt ngay trên.
 */

//Thông tin cá nhân. Chưa nhập lần nào => null
export const getThongTinCaNhanKey = 'getThongTinCaNhan';
export const getThongTinCaNhan = async (): Promise<IThongTinCaNhan | null> => {
  const rows = await queryRows<IThongTinCaNhan>(
    `SELECT hoTen, bietDanh, ngaySinh, gioiTinh, soDienThoai, email, diaChi, ngheNghiep,
       noiLamViec, maSoThue, soCccd, capNhatLuc
     FROM thong_tin_ca_nhan WHERE id = 1`
  );
  return rows[0] ?? null;
};

//Lưu thông tin cá nhân (thêm mới hoặc ghi đè dòng id = 1)
export const luuThongTinCaNhan = async (payload: ILuuThongTinCaNhanPayload): Promise<void> => {
  await db.execute(
    `INSERT INTO thong_tin_ca_nhan
       (id, hoTen, bietDanh, ngaySinh, gioiTinh, soDienThoai, email, diaChi, ngheNghiep, noiLamViec,
        maSoThue, soCccd)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       hoTen = excluded.hoTen, bietDanh = excluded.bietDanh, ngaySinh = excluded.ngaySinh,
       gioiTinh = excluded.gioiTinh, soDienThoai = excluded.soDienThoai, email = excluded.email,
       diaChi = excluded.diaChi, ngheNghiep = excluded.ngheNghiep, noiLamViec = excluded.noiLamViec,
       maSoThue = excluded.maSoThue, soCccd = excluded.soCccd, capNhatLuc = datetime('now')`,
    [
      payload.hoTen,
      payload.bietDanh,
      payload.ngaySinh,
      payload.gioiTinh,
      payload.soDienThoai,
      payload.email,
      payload.diaChi,
      payload.ngheNghiep,
      payload.noiLamViec,
      payload.maSoThue,
      payload.soCccd,
    ]
  );
};
