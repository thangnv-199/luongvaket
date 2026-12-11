import axios from 'axios';
import { db, queryRows } from 'src/configs/database';
import { chuyenGiaPnj, chuyenGiaVangTheGioi, chuyenTyGiaVietcombank } from '../utils/gold';
import {
  ELOAI_TAI_SAN,
  ENGUON_GIA,
  URL_GIA_VANG_PNJ,
  URL_GIA_VANG_THE_GIOI,
  URL_TY_GIA_VIETCOMBANK,
} from './Gold.enum';
import {
  IGiaoDichDauTu,
  IGiaTaiSan,
  IGiaVangPnjResponse,
  IGiaVangTheGioiResponse,
  ILuuGiaoDichPayload,
  INhapGiaTayPayload,
} from './Gold.type';

const COLUMNS_GIAO_DICH =
  'id, loaiTaiSan, maSanPham, loaiGiaoDich, soLuong, donGia, phi, ngay, noiGiaoDich, ghiChu, taoLuc, capNhatLuc';

//Toàn bộ giao dịch của 1 loại tài sản, mới nhất trước
export const getDanhSachGiaoDichKey = 'getDanhSachGiaoDich';
export const getDanhSachGiaoDich = (loaiTaiSan: ELOAI_TAI_SAN): Promise<IGiaoDichDauTu[]> =>
  queryRows<IGiaoDichDauTu>(
    `SELECT ${COLUMNS_GIAO_DICH} FROM giao_dich_dau_tu WHERE loaiTaiSan = ?
     ORDER BY ngay DESC, id DESC`,
    [loaiTaiSan]
  );

//Chi tiết 1 giao dịch. Không có => null
export const getGiaoDichKey = 'getGiaoDich';
export const getGiaoDich = async (id: number): Promise<IGiaoDichDauTu | null> => {
  const rows = await queryRows<IGiaoDichDauTu>(
    `SELECT ${COLUMNS_GIAO_DICH} FROM giao_dich_dau_tu WHERE id = ?`,
    [id]
  );
  return rows[0] ?? null;
};

//Thêm (không có id) hoặc sửa (có id) giao dịch
export const luuGiaoDich = async ({ id, ...payload }: ILuuGiaoDichPayload): Promise<void> => {
  const values = [
    payload.loaiTaiSan,
    payload.maSanPham,
    payload.loaiGiaoDich,
    payload.soLuong,
    payload.donGia,
    payload.phi,
    payload.ngay,
    payload.noiGiaoDich,
    payload.ghiChu,
  ];

  if (id) {
    await db.execute(
      `UPDATE giao_dich_dau_tu SET
         loaiTaiSan = ?, maSanPham = ?, loaiGiaoDich = ?, soLuong = ?, donGia = ?, phi = ?, ngay = ?,
         noiGiaoDich = ?, ghiChu = ?, capNhatLuc = datetime('now')
       WHERE id = ?`,
      [...values, id]
    );
    return;
  }

  await db.execute(
    `INSERT INTO giao_dich_dau_tu
       (loaiTaiSan, maSanPham, loaiGiaoDich, soLuong, donGia, phi, ngay, noiGiaoDich, ghiChu)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    values
  );
};

//Xoá giao dịch
export const xoaGiaoDich = async (id: number): Promise<void> => {
  await db.execute('DELETE FROM giao_dich_dau_tu WHERE id = ?', [id]);
};

//Giá mới nhất của từng sản phẩm thuộc 1 loại tài sản (dòng có id lớn nhất)
export const getGiaMoiNhatKey = 'getGiaMoiNhat';
export const getGiaMoiNhat = (loaiTaiSan: ELOAI_TAI_SAN): Promise<IGiaTaiSan[]> =>
  queryRows<IGiaTaiSan>(
    `SELECT g.* FROM gia_tai_san g
     JOIN (SELECT MAX(id) AS id FROM gia_tai_san WHERE loaiTaiSan = ? GROUP BY maSanPham) m
       ON m.id = g.id`,
    [loaiTaiSan]
  );

/** Thêm 1 mức giá, hoặc chỉ gia hạn denLuc nếu trùng giá + nguồn của dòng mới nhất */
const ghiGia = async (
  loaiTaiSan: ELOAI_TAI_SAN,
  gia: Pick<IGiaTaiSan, 'maSanPham' | 'giaMuaVao' | 'giaBanRa' | 'niemYetLuc' | 'nguon'>,
  luc: string
) => {
  const [cuoi] = await queryRows<IGiaTaiSan>(
    `SELECT * FROM gia_tai_san WHERE loaiTaiSan = ? AND maSanPham = ? ORDER BY id DESC LIMIT 1`,
    [loaiTaiSan, gia.maSanPham]
  );
  if (
    cuoi &&
    cuoi.nguon === gia.nguon &&
    cuoi.giaMuaVao === gia.giaMuaVao &&
    cuoi.giaBanRa === gia.giaBanRa
  ) {
    await db.execute('UPDATE gia_tai_san SET denLuc = ?, niemYetLuc = ? WHERE id = ?', [
      luc,
      gia.niemYetLuc,
      cuoi.id,
    ]);
    return;
  }
  await db.execute(
    `INSERT INTO gia_tai_san
       (loaiTaiSan, maSanPham, giaMuaVao, giaBanRa, nguon, niemYetLuc, tuLuc, denLuc)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [loaiTaiSan, gia.maSanPham, gia.giaMuaVao, gia.giaBanRa, gia.nguon, gia.niemYetLuc, luc, luc]
  );
};

/**
 * Lấy bảng giá vàng PNJ rồi lưu vào lịch sử giá. Gọi thẳng axios (không qua axiosClient) để lỗi
 * mạng khi tự cập nhật không hiện Toast mỗi lần mở tab: màn hình tự báo "chưa cập nhật được".
 * Trả về thời điểm lấy (ISO)
 */
export const capNhatGiaVangKey = 'capNhatGiaVang';
export const capNhatGiaVang = async (): Promise<string> => {
  const { data } = await axios.get<IGiaVangPnjResponse>(URL_GIA_VANG_PNJ, { timeout: 15000 });
  const dsGia = chuyenGiaPnj(data);
  if (!dsGia.length) throw new Error('Bảng giá PNJ không có dữ liệu');

  const luc = new Date().toISOString();
  for (const gia of dsGia) {
    await ghiGia(ELOAI_TAI_SAN.VANG, { ...gia, nguon: ENGUON_GIA.PNJ }, luc);
  }
  return luc;
};

/**
 * Lấy giá vàng thế giới (gold-api.com) + tỷ giá USD (Vietcombank) rồi lưu lịch sử giá (loại tài sản
 * THE_GIOI). 2 nguồn độc lập: nguồn nào lấy được thì lưu nguồn đó, cả 2 lỗi mới báo lỗi. Gọi thẳng
 * axios như capNhatGiaVang. Trả về thời điểm lấy (ISO)
 */
export const capNhatGiaTheGioiKey = 'capNhatGiaTheGioi';
export const capNhatGiaTheGioi = async (): Promise<string> => {
  const [vang, tyGia] = await Promise.allSettled([
    axios
      .get<IGiaVangTheGioiResponse>(URL_GIA_VANG_THE_GIOI, { timeout: 15000 })
      .then(({ data }) => chuyenGiaVangTheGioi(data)),
    axios
      .get<string>(URL_TY_GIA_VIETCOMBANK, { timeout: 15000, responseType: 'text' })
      .then(({ data }) => chuyenTyGiaVietcombank(data)),
  ]);

  const luc = new Date().toISOString();
  const dsGia = [
    vang.status === 'fulfilled' && vang.value && { ...vang.value, nguon: ENGUON_GIA.GOLD_API },
    tyGia.status === 'fulfilled' &&
      tyGia.value && { ...tyGia.value, nguon: ENGUON_GIA.VIETCOMBANK },
  ].filter((gia) => !!gia);
  if (!dsGia.length) throw new Error('Không lấy được giá vàng thế giới / tỷ giá');

  for (const gia of dsGia) {
    await ghiGia(ELOAI_TAI_SAN.THE_GIOI, gia, luc);
  }
  return luc;
};

//Nhập giá tay cho 1 sản phẩm (không có giá tự động, hoặc muốn dùng giá tiệm mình hay bán)
export const nhapGiaTay = async (payload: INhapGiaTayPayload): Promise<void> => {
  await ghiGia(
    payload.loaiTaiSan,
    { ...payload, nguon: ENGUON_GIA.TAY, niemYetLuc: null },
    new Date().toISOString()
  );
};
