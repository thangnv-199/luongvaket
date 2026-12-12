import axios from 'axios';
import { db, queryRows } from 'src/configs/database';
import { luuFileQuaHeThong } from 'src/utils/saveFile';
import { chuyenGiaTheGioi, chuyenTyGiaVietcombank } from '../utils/common';
import { taoCsvGiaoDich, tenFileCsvGiaoDich } from '../utils/exportCsv';
import { CAU_HINH_DAU_TU, DS_LOAI_DAU_TU, gopSanPhamThem } from './Investment.config';
import {
  ELOAI_TAI_SAN,
  EMA_THE_GIOI,
  ENGUON_GIA,
  ICauHinhDauTu,
  KY_HIEU_THE_GIOI,
  TLoaiDauTu,
  URL_GIA_THE_GIOI,
  URL_TY_GIA_VIETCOMBANK,
} from './Investment.enum';
import {
  ICoinTheoDoi,
  IGiaoDichDauTu,
  IGiaTaiSan,
  IGiaTheGioiResponse,
  ILuuGiaoDichPayload,
  INhapGiaTayPayload,
  ISanPhamThem,
} from './Investment.type';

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

/** Câu thêm 1 giao dịch (dùng chung với nhập file sàn) */
export const SQL_THEM_GIAO_DICH = `INSERT INTO giao_dich_dau_tu
  (loaiTaiSan, maSanPham, loaiGiaoDich, soLuong, donGia, phi, ngay, noiGiaoDich, ghiChu)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** Giá trị theo thứ tự cột của SQL_THEM_GIAO_DICH (và câu UPDATE ở luuGiaoDich) */
export const giaTriGiaoDich = (payload: Omit<ILuuGiaoDichPayload, 'id'>) => [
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

//Thêm (không có id) hoặc sửa (có id) giao dịch
export const luuGiaoDich = async ({ id, ...payload }: ILuuGiaoDichPayload): Promise<void> => {
  const values = giaTriGiaoDich(payload);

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

  await db.execute(SQL_THEM_GIAO_DICH, values);
};

//Xoá giao dịch (kèm liên kết lệnh sàn đã nhập: nhập lại file thì lệnh đó được nhập lại)
export const xoaGiaoDich = async (id: number): Promise<void> => {
  await db.transaction(async (tx) => {
    await tx.execute('DELETE FROM lenh_da_nhap WHERE giaoDichId = ?', [id]);
    await tx.execute('DELETE FROM giao_dich_dau_tu WHERE id = ?', [id]);
  });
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

/**
 * Giá của từng sản phẩm tại 1 thời điểm (ISO): dòng mới nhất bắt đầu từ trước lúc đó. Sản phẩm
 * chưa có giá trước lúc đó => không có trong kết quả. Dùng tính biến động 24h ở Trang chủ
 */
export const getGiaTaiLuc = (loaiTaiSan: ELOAI_TAI_SAN, luc: string): Promise<IGiaTaiSan[]> =>
  queryRows<IGiaTaiSan>(
    `SELECT g.* FROM gia_tai_san g
     JOIN (SELECT MAX(id) AS id FROM gia_tai_san WHERE loaiTaiSan = ? AND tuLuc <= ?
           GROUP BY maSanPham) m
       ON m.id = g.id`,
    [loaiTaiSan, luc]
  );

/**
 * Thêm 1 mức giá, hoặc chỉ gia hạn denLuc nếu trùng giá + nguồn của dòng mới nhất (% 24h đổi theo
 * thời gian nên chỉ cập nhật, không tính là giá mới)
 */
export const ghiGia = async (
  loaiTaiSan: ELOAI_TAI_SAN,
  gia: Pick<IGiaTaiSan, 'maSanPham' | 'giaMuaVao' | 'giaBanRa' | 'niemYetLuc' | 'nguon'> &
    Partial<Pick<IGiaTaiSan, 'phanTram24h'>>,
  luc: string
) => {
  const phanTram24h = gia.phanTram24h ?? null;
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
    await db.execute(
      'UPDATE gia_tai_san SET denLuc = ?, niemYetLuc = ?, phanTram24h = ? WHERE id = ?',
      [luc, gia.niemYetLuc, phanTram24h, cuoi.id]
    );
    return;
  }
  await db.execute(
    `INSERT INTO gia_tai_san
       (loaiTaiSan, maSanPham, giaMuaVao, giaBanRa, nguon, niemYetLuc, phanTram24h, tuLuc, denLuc)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      loaiTaiSan,
      gia.maSanPham,
      gia.giaMuaVao,
      gia.giaBanRa,
      gia.nguon,
      gia.niemYetLuc,
      phanTram24h,
      luc,
      luc,
    ]
  );
};

//Sản phẩm người dùng tự thêm của 1 loại tài sản (tiền số: coin), cũ trước
export const getSanPhamThemKey = 'getSanPhamThem';
export const getSanPhamThem = (loaiTaiSan: ELOAI_TAI_SAN): Promise<ISanPhamThem[]> =>
  queryRows<ISanPhamThem>(
    `SELECT loaiTaiSan, ma, ten, tenNgan, maNguon FROM san_pham_dau_tu WHERE loaiTaiSan = ?
     ORDER BY taoLuc, ma`,
    [loaiTaiSan]
  );

//Thêm sản phẩm (đã có thì cập nhật tên)
export const themSanPham = async (sanPham: ISanPhamThem): Promise<void> => {
  await db.execute(
    `INSERT INTO san_pham_dau_tu (loaiTaiSan, ma, ten, tenNgan, maNguon) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (loaiTaiSan, ma) DO UPDATE SET ten = excluded.ten, tenNgan = excluded.tenNgan,
       maNguon = excluded.maNguon`,
    [sanPham.loaiTaiSan, sanPham.ma, sanPham.ten, sanPham.tenNgan, sanPham.maNguon]
  );
};

/**
 * Lấy giá vàng + bạc thế giới (gold-api.com) và tỷ giá USD (Vietcombank) rồi lưu lịch sử giá (loại
 * tài sản THE_GIOI). Các nguồn độc lập: nguồn nào lấy được thì lưu nguồn đó, tất cả lỗi mới báo lỗi.
 * Gọi thẳng axios (không qua axiosClient) để lỗi mạng khi tự cập nhật không hiện Toast mỗi lần mở tab.
 * Trả về thời điểm lấy (ISO)
 */
export const capNhatGiaTheGioiKey = 'capNhatGiaTheGioi';
export const capNhatGiaTheGioi = async (): Promise<string> => {
  const dsKimLoai = [EMA_THE_GIOI.XAU_USD, EMA_THE_GIOI.XAG_USD];
  const ketQua = await Promise.allSettled([
    ...dsKimLoai.map((ma) =>
      axios
        .get<IGiaTheGioiResponse>(`${URL_GIA_THE_GIOI}${KY_HIEU_THE_GIOI[ma]}`, { timeout: 15000 })
        .then(({ data }) => chuyenGiaTheGioi(data, ma))
        .then((gia) => gia && { ...gia, nguon: ENGUON_GIA.GOLD_API })
    ),
    axios
      .get<string>(URL_TY_GIA_VIETCOMBANK, { timeout: 15000, responseType: 'text' })
      .then(({ data }) => chuyenTyGiaVietcombank(data))
      .then((gia) => gia && { ...gia, nguon: ENGUON_GIA.VIETCOMBANK }),
  ]);

  const luc = new Date().toISOString();
  const dsGia = ketQua.flatMap((item) =>
    item.status === 'fulfilled' && item.value ? [item.value] : []
  );
  if (!dsGia.length) throw new Error('Không lấy được giá thế giới / tỷ giá');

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

/**
 * Xuất giao dịch ra file CSV (1 danh mục, không truyền => mọi danh mục) rồi mở hộp thoại lưu file
 * của hệ thống. Trả tên file + số giao dịch, huỷ => null
 */
export const xuatCsvGiaoDich = async (
  loaiTaiSan?: TLoaiDauTu
): Promise<{ tenFile: string; soGiaoDich: number } | null> => {
  const dsLoai = loaiTaiSan ? [loaiTaiSan] : DS_LOAI_DAU_TU;
  const dauHoi = dsLoai.map(() => '?').join(', ');
  const [dsGiaoDich, dsSanPhamThem] = await Promise.all([
    queryRows<IGiaoDichDauTu>(
      `SELECT ${COLUMNS_GIAO_DICH} FROM giao_dich_dau_tu WHERE loaiTaiSan IN (${dauHoi})`,
      dsLoai
    ),
    queryRows<ISanPhamThem>('SELECT loaiTaiSan, ma, ten, tenNgan, maNguon FROM san_pham_dau_tu'),
  ]);
  if (!dsGiaoDich.length) throw new Error('Chưa có giao dịch nào để xuất');

  const cauHinhTheoLoai = Object.fromEntries(
    DS_LOAI_DAU_TU.map((loai) => [loai, gopSanPhamThem(CAU_HINH_DAU_TU[loai], dsSanPhamThem)])
  ) as Record<TLoaiDauTu, ICauHinhDauTu>;
  const tenFile = await luuFileQuaHeThong(
    taoCsvGiaoDich(dsGiaoDich, cauHinhTheoLoai),
    tenFileCsvGiaoDich(loaiTaiSan),
    'text/csv'
  );
  return tenFile ? { tenFile, soGiaoDich: dsGiaoDich.length } : null;
};

//Danh sách coin theo dõi, theo thứ tự người dùng xếp
export const getCoinTheoDoiKey = 'getCoinTheoDoi';
export const getCoinTheoDoi = (): Promise<ICoinTheoDoi[]> =>
  queryRows<ICoinTheoDoi>(
    'SELECT ma, ten, tenNgan, thuTu FROM coin_theo_doi ORDER BY thuTu, taoLuc'
  );

//Thêm coin vào cuối danh sách theo dõi (đã có thì chỉ cập nhật tên)
export const themCoinTheoDoi = async (coin: Pick<ICoinTheoDoi, 'ma' | 'ten' | 'tenNgan'>) => {
  await db.execute(
    `INSERT INTO coin_theo_doi (ma, ten, tenNgan, thuTu)
     VALUES (?, ?, ?, (SELECT COALESCE(MAX(thuTu), 0) + 1 FROM coin_theo_doi))
     ON CONFLICT (ma) DO UPDATE SET ten = excluded.ten, tenNgan = excluded.tenNgan`,
    [coin.ma, coin.ten, coin.tenNgan]
  );
};

//Bỏ coin khỏi danh sách theo dõi
export const boCoinTheoDoi = async (ma: string) => {
  await db.execute('DELETE FROM coin_theo_doi WHERE ma = ?', [ma]);
};

/** Đổi chỗ coin với coin liền trên (huong -1) / liền dưới (1), đánh lại thứ tự 1..n */
export const doiThuTuCoinTheoDoi = async ({ ma, huong }: { ma: string; huong: -1 | 1 }) => {
  const ds = await getCoinTheoDoi();
  const viTri = ds.findIndex((item) => item.ma === ma);
  const viTriMoi = viTri + huong;
  if (viTri < 0 || viTriMoi < 0 || viTriMoi >= ds.length) return;
  [ds[viTri], ds[viTriMoi]] = [ds[viTriMoi], ds[viTri]];
  await db.transaction(async (tx) => {
    for (const [index, item] of ds.entries()) {
      await tx.execute('UPDATE coin_theo_doi SET thuTu = ? WHERE ma = ?', [index + 1, item.ma]);
    }
  });
};
