import { db, queryRows } from 'src/configs/database';
import { ILuuNguoiPhuThuocPayload, INguoiPhuThuoc } from './Dependent.type';

const COLUMNS_NGUOI_PHU_THUOC =
  'id, hoTen, quanHe, ngaySinh, maSoThue, tuThang, denThang, ghiChu, taoLuc, capNhatLuc';

//Toàn bộ người phụ thuộc (ít dữ liệu nên lấy hết 1 lần): đang giảm trừ trước, rồi theo tháng bắt đầu
export const getDanhSachNguoiPhuThuocKey = 'getDanhSachNguoiPhuThuoc';
export const getDanhSachNguoiPhuThuoc = (): Promise<INguoiPhuThuoc[]> =>
  queryRows<INguoiPhuThuoc>(
    `SELECT ${COLUMNS_NGUOI_PHU_THUOC} FROM nguoi_phu_thuoc
     ORDER BY denThang IS NULL DESC, tuThang ASC, id ASC`
  );

//Chi tiết 1 người phụ thuộc. Không có => null
export const getNguoiPhuThuocKey = 'getNguoiPhuThuoc';
export const getNguoiPhuThuoc = async (id: number): Promise<INguoiPhuThuoc | null> => {
  const rows = await queryRows<INguoiPhuThuoc>(
    `SELECT ${COLUMNS_NGUOI_PHU_THUOC} FROM nguoi_phu_thuoc WHERE id = ?`,
    [id]
  );
  return rows[0] ?? null;
};

//Thêm (không có id) hoặc sửa (có id) người phụ thuộc
export const luuNguoiPhuThuoc = async ({
  id,
  ...payload
}: ILuuNguoiPhuThuocPayload): Promise<void> => {
  const values = [
    payload.hoTen,
    payload.quanHe,
    payload.ngaySinh,
    payload.maSoThue,
    payload.tuThang,
    payload.denThang,
    payload.ghiChu,
  ];

  if (id) {
    await db.execute(
      `UPDATE nguoi_phu_thuoc SET
         hoTen = ?, quanHe = ?, ngaySinh = ?, maSoThue = ?, tuThang = ?, denThang = ?, ghiChu = ?,
         capNhatLuc = datetime('now')
       WHERE id = ?`,
      [...values, id]
    );
    return;
  }

  await db.execute(
    `INSERT INTO nguoi_phu_thuoc (hoTen, quanHe, ngaySinh, maSoThue, tuThang, denThang, ghiChu)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    values
  );
};

//Xoá người phụ thuộc
export const xoaNguoiPhuThuoc = async (id: number): Promise<void> => {
  await db.execute('DELETE FROM nguoi_phu_thuoc WHERE id = ?', [id]);
};
