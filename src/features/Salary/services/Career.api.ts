import { db, queryRows } from 'src/configs/database';
import { ILuuMocTuThemPayload, IMocTuThem } from './Career.type';

const COLUMNS_MOC = 'id, thang, tieuDe, loai, noiLamViecId, moTa, taoLuc, capNhatLuc';

//Toàn bộ mốc sự nghiệp tự thêm (ít dữ liệu nên lấy hết 1 lần), mới nhất trước
export const getDanhSachMocTuThemKey = 'getDanhSachMocTuThem';
export const getDanhSachMocTuThem = (): Promise<IMocTuThem[]> =>
  queryRows<IMocTuThem>(`SELECT ${COLUMNS_MOC} FROM moc_su_nghiep ORDER BY thang DESC, id DESC`);

//Chi tiết 1 mốc tự thêm. Không có => null
export const getMocTuThemKey = 'getMocTuThem';
export const getMocTuThem = async (id: number): Promise<IMocTuThem | null> => {
  const rows = await queryRows<IMocTuThem>(
    `SELECT ${COLUMNS_MOC} FROM moc_su_nghiep WHERE id = ?`,
    [id]
  );
  return rows[0] ?? null;
};

//Thêm (không có id) hoặc sửa (có id) mốc tự thêm
export const luuMocTuThem = async ({ id, ...payload }: ILuuMocTuThemPayload): Promise<void> => {
  const values = [payload.thang, payload.tieuDe, payload.loai, payload.noiLamViecId, payload.moTa];

  if (id) {
    await db.execute(
      `UPDATE moc_su_nghiep SET
         thang = ?, tieuDe = ?, loai = ?, noiLamViecId = ?, moTa = ?, capNhatLuc = datetime('now')
       WHERE id = ?`,
      [...values, id]
    );
    return;
  }

  await db.execute(
    'INSERT INTO moc_su_nghiep (thang, tieuDe, loai, noiLamViecId, moTa) VALUES (?, ?, ?, ?, ?)',
    values
  );
};

//Xoá mốc tự thêm
export const xoaMocTuThem = async (id: number): Promise<void> => {
  await db.execute('DELETE FROM moc_su_nghiep WHERE id = ?', [id]);
};
