import { db, queryRows } from 'src/configs/database';
import { ILuuNoiLamViecPayload, INoiLamViec } from './Work.type';

/**
 * Dữ liệu lưu cục bộ bằng SQLite (src/configs/database.ts), không gọi server.
 * Quy ước giống API: hàm dùng cho query có hằng `<tenHam>Key` đặt ngay trên.
 */

const COLUMNS = `id, tenCongTy, chucDanh, hinhThuc, diaDiem, batDau, ketThuc, moTa, ghiChu,
  taoLuc, capNhatLuc`;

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

//Thêm (không có id) hoặc sửa (có id)
export const luuNoiLamViec = async ({ id, ...payload }: ILuuNoiLamViecPayload): Promise<void> => {
  const values = [
    payload.tenCongTy,
    payload.chucDanh,
    payload.hinhThuc,
    payload.diaDiem,
    payload.batDau,
    payload.ketThuc,
    payload.moTa,
    payload.ghiChu,
  ];

  if (id) {
    await db.execute(
      `UPDATE noi_lam_viec SET
         tenCongTy = ?, chucDanh = ?, hinhThuc = ?, diaDiem = ?, batDau = ?, ketThuc = ?,
         moTa = ?, ghiChu = ?, capNhatLuc = datetime('now')
       WHERE id = ?`,
      [...values, id]
    );
    return;
  }

  await db.execute(
    `INSERT INTO noi_lam_viec
       (tenCongTy, chucDanh, hinhThuc, diaDiem, batDau, ketThuc, moTa, ghiChu)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    values
  );
};

//Xoá nơi làm việc
export const xoaNoiLamViec = async (id: number): Promise<void> => {
  await db.execute('DELETE FROM noi_lam_viec WHERE id = ?', [id]);
};
