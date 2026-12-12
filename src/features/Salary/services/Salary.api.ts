import { db, queryRows } from 'src/configs/database';
import { ILuuMucLuongPayload, ILuuNoiLamViecPayload, IMucLuong, INoiLamViec } from './Salary.type';

/**
 * Dữ liệu lưu cục bộ bằng SQLite (src/configs/database.ts), không gọi server.
 * Quy ước giống API: hàm dùng cho query có hằng `<tenHam>Key` đặt ngay trên.
 */

const COLUMNS = `id, tenCongTy, chucDanh, hinhThuc, diaDiem, vungLuong, batDau, ketThuc, moTa,
  ghiChu, taoLuc, capNhatLuc`;

//Danh sách nơi làm việc, mới nhất trước (đang làm lên đầu)
export const getDanhSachNoiLamViecKey = 'getDanhSachNoiLamViec';
export const getDanhSachNoiLamViec = (): Promise<INoiLamViec[]> =>
  queryRows<INoiLamViec>(
    `SELECT ${COLUMNS} FROM noi_lam_viec
     ORDER BY batDau DESC, (ketThuc IS NULL) DESC, ketThuc DESC, id DESC`
  );

//Chi tiết 1 nơi làm việc. Không có => null
export const getNoiLamViecKey = 'getNoiLamViec';
export const getNoiLamViec = async (id: number): Promise<INoiLamViec | null> => {
  const rows = await queryRows<INoiLamViec>(`SELECT ${COLUMNS} FROM noi_lam_viec WHERE id = ?`, [
    id,
  ]);
  return rows[0] ?? null;
};

//Thêm (không có id) hoặc sửa (có id) nơi làm việc, trả về id
export const luuNoiLamViec = async ({ id, ...payload }: ILuuNoiLamViecPayload): Promise<number> => {
  const values = [
    payload.tenCongTy,
    payload.chucDanh,
    payload.hinhThuc,
    payload.diaDiem,
    payload.vungLuong,
    payload.batDau,
    payload.ketThuc,
    payload.moTa,
    payload.ghiChu,
  ];

  if (id) {
    await db.execute(
      `UPDATE noi_lam_viec SET
         tenCongTy = ?, chucDanh = ?, hinhThuc = ?, diaDiem = ?, vungLuong = ?, batDau = ?, ketThuc = ?,
         moTa = ?, ghiChu = ?, capNhatLuc = datetime('now')
       WHERE id = ?`,
      [...values, id]
    );
    return id;
  }

  const result = await db.execute(
    `INSERT INTO noi_lam_viec
       (tenCongTy, chucDanh, hinhThuc, diaDiem, vungLuong, batDau, ketThuc, moTa, ghiChu)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    values
  );
  return result.insertId!;
};

//Xoá nơi làm việc (kèm các mức lương, thưởng/khác của vị trí đó, bỏ liên kết ở quá trình đóng
//BHXH)
export const xoaNoiLamViec = async (id: number): Promise<void> => {
  await db.transaction(async (tx) => {
    await tx.execute('DELETE FROM muc_luong WHERE noiLamViecId = ?', [id]);
    await tx.execute('UPDATE qua_trinh_dong_bhxh SET noiLamViecId = NULL WHERE noiLamViecId = ?', [
      id,
    ]);
    await tx.execute('DELETE FROM thu_nhap_khac WHERE noiLamViecId = ?', [id]);
    await tx.execute('UPDATE moc_su_nghiep SET noiLamViecId = NULL WHERE noiLamViecId = ?', [id]);
    await tx.execute('DELETE FROM noi_lam_viec WHERE id = ?', [id]);
  });
};

const COLUMNS_LUONG = 'id, noiLamViecId, tuThang, soTien, ghiChu, taoLuc';

//Toàn bộ mức lương (ít dữ liệu nên lấy hết 1 lần), mới nhất trước
export const getDanhSachMucLuongKey = 'getDanhSachMucLuong';
export const getDanhSachMucLuong = (): Promise<IMucLuong[]> =>
  queryRows<IMucLuong>(`SELECT ${COLUMNS_LUONG} FROM muc_luong ORDER BY tuThang DESC, id DESC`);

//Chi tiết 1 mức lương. Không có => null
export const getMucLuongKey = 'getMucLuong';
export const getMucLuong = async (id: number): Promise<IMucLuong | null> => {
  const rows = await queryRows<IMucLuong>(`SELECT ${COLUMNS_LUONG} FROM muc_luong WHERE id = ?`, [
    id,
  ]);
  return rows[0] ?? null;
};

//Thêm (không có id) hoặc sửa (có id) mức lương
export const luuMucLuong = async ({ id, ...payload }: ILuuMucLuongPayload): Promise<void> => {
  if (id) {
    await db.execute('UPDATE muc_luong SET tuThang = ?, soTien = ?, ghiChu = ? WHERE id = ?', [
      payload.tuThang,
      payload.soTien,
      payload.ghiChu,
      id,
    ]);
    return;
  }

  await db.execute(
    'INSERT INTO muc_luong (noiLamViecId, tuThang, soTien, ghiChu) VALUES (?, ?, ?, ?)',
    [payload.noiLamViecId, payload.tuThang, payload.soTien, payload.ghiChu]
  );
};

//Xoá mức lương
export const xoaMucLuong = async (id: number): Promise<void> => {
  await db.execute('DELETE FROM muc_luong WHERE id = ?', [id]);
};
