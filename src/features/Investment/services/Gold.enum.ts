import {
  ELOAI_TAI_SAN,
  EMA_THE_GIOI,
  ENGUON_GIA,
  ETIEN_TE,
  ICauHinhDauTu,
} from './Investment.enum';

/** Loại vàng (maSanPham của giao dịch vàng) */
export enum ELOAI_VANG {
  MIENG_SJC = 'vang_mieng_sjc',
  NHAN_9999 = 'nhan_9999',
  NU_TRANG_9999 = 'nu_trang_9999',
  VANG_22K = 'vang_22k',
  VANG_18K = 'vang_18k',
  VANG_14K = 'vang_14k',
  VANG_10K = 'vang_10k',
  KHAC = 'khac',
}

/** Bảng giá vàng PNJ (endpoint công khai không chính thức của web PNJ, khu vực TP.HCM) */
export const URL_GIA_VANG_PNJ = 'https://edge-api.pnj.io/ecom-frontend/v1/get-gold-price?zone=00';
/** Giá PNJ tính theo nghìn đồng / chỉ */
export const HE_SO_GIA_PNJ = 1000;

/** 1 chỉ = 3,75 g */
export const GRAM_MOI_CHI = 3.75;

/** Vàng: lưu theo chỉ, giá PNJ, so chênh lệch thế giới với SJC miếng */
export const CAU_HINH_VANG: ICauHinhDauTu = {
  loaiTaiSan: ELOAI_TAI_SAN.VANG,
  ten: 'Vàng',
  tenThuong: 'vàng',
  moTaNgan: 'Giá PNJ, tính theo chỉ',
  icon: 'gold',
  tienTe: ETIEN_TE.VND,
  soLeSoLuong: 4,
  dsDonVi: [
    { ma: 'chi', nhan: 'chỉ', heSo: 1 },
    { ma: 'luong', nhan: 'lượng', heSo: 10 },
    { ma: 'gram', nhan: 'gram', heSo: 1 / GRAM_MOI_CHI },
  ],
  donViPhu: { ma: 'luong', nhan: 'lượng', heSo: 10, nguong: 10 },
  goiYDonVi: '1 lượng (cây) = 10 chỉ, 1 chỉ = 3,75 gram',
  gramMoiDonViGoc: GRAM_MOI_CHI,
  // maNguon = mã sản phẩm (masp) ở bảng giá PNJ. Thứ tự hiển thị ở form, bảng giá
  dsSanPham: [
    { ma: ELOAI_VANG.MIENG_SJC, ten: 'Vàng miếng SJC 999.9', tenNgan: 'SJC miếng', maNguon: 'SJC' },
    { ma: ELOAI_VANG.NHAN_9999, ten: 'Nhẫn trơn 999.9', tenNgan: 'Nhẫn 999.9', maNguon: 'N24K' },
    {
      ma: ELOAI_VANG.NU_TRANG_9999,
      ten: 'Vàng nữ trang 999.9 (24K)',
      tenNgan: 'Nữ trang 24K',
      maNguon: '24K',
    },
    { ma: ELOAI_VANG.VANG_22K, ten: 'Vàng 916 (22K)', tenNgan: 'Vàng 22K', maNguon: '22K' },
    { ma: ELOAI_VANG.VANG_18K, ten: 'Vàng 750 (18K)', tenNgan: 'Vàng 18K', maNguon: '75' },
    { ma: ELOAI_VANG.VANG_14K, ten: 'Vàng 585 (14K)', tenNgan: 'Vàng 14K', maNguon: '58.5' },
    { ma: ELOAI_VANG.VANG_10K, ten: 'Vàng 416 (10K)', tenNgan: 'Vàng 10K', maNguon: '41' },
    { ma: ELOAI_VANG.KHAC, ten: 'Vàng khác (tự nhập giá)', tenNgan: 'Vàng khác', maNguon: null },
  ],
  maSanPhamMacDinh: ELOAI_VANG.NHAN_9999,
  nguonGia: ENGUON_GIA.PNJ,
  tenNguonGia: 'PNJ (TP.HCM)',
  maTheGioi: EMA_THE_GIOI.XAU_USD,
  tenTheGioi: 'Vàng thế giới (XAU)',
  maSoSanh: ELOAI_VANG.MIENG_SJC,
  goiYNoiGiaoDich: 'VD: PNJ Nguyễn Trãi, tiệm vàng Kim Thành',
  goiYGhiChu: 'VD: Mua làm của hồi môn',
  ghiChuDinhGia:
    'Giá trị vàng đang giữ tính theo giá tiệm mua vào (số tiền nhận được nếu bán hôm nay), nên ngay sau khi mua thường lỗ khoảng chênh lệch giữa giá bán ra và mua vào.',
};
