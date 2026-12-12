import type { MaterialCommunityIconProps } from 'src/components/Icons';

/** Loại tài sản (lưu SQLite dạng chuỗi ở giao_dich_dau_tu / gia_tai_san) */
export enum ELOAI_TAI_SAN {
  VANG = 'vang',
  BAC = 'bac',
  TIEN_SO = 'tien_so',
  /** Giá tham chiếu thế giới (XAU, XAG, tỷ giá USD), chỉ lưu lịch sử giá, không giao dịch */
  THE_GIOI = 'the_gioi',
}

/** Loại tài sản có danh mục (mua bán được). Thêm loại mới: thêm vào đây + cấu hình ở Investment.config */
export type TLoaiDauTu = ELOAI_TAI_SAN.VANG | ELOAI_TAI_SAN.BAC | ELOAI_TAI_SAN.TIEN_SO;

/** Tiền tệ của giá, vốn, lãi/lỗ trong 1 danh mục (vàng, bạc: đồng; tiền số: USDT) */
export enum ETIEN_TE {
  VND = 'vnd',
  USDT = 'usdt',
}

export enum ELOAI_GIAO_DICH {
  MUA = 'mua',
  BAN = 'ban',
}

export const LOAI_GIAO_DICH_LABEL: Record<ELOAI_GIAO_DICH, string> = {
  [ELOAI_GIAO_DICH.MUA]: 'Mua',
  [ELOAI_GIAO_DICH.BAN]: 'Bán',
};

/** Nguồn của 1 mức giá */
export enum ENGUON_GIA {
  PNJ = 'pnj', // giá vàng PNJ
  PHU_QUY = 'phu_quy', // giá bạc Phú Quý
  TAY = 'tay', // người dùng tự nhập
  GOLD_API = 'gold_api', // giá vàng/bạc thế giới gold-api.com
  VIETCOMBANK = 'vietcombank', // tỷ giá Vietcombank
  COINGECKO = 'coingecko', // giá tiền số, tỷ giá USDT/VND
}

/** Mã sản phẩm của loại tài sản THE_GIOI */
export enum EMA_THE_GIOI {
  /** Vàng thế giới, USD/ounce (giaMuaVao = giá giao ngay, giaBanRa null) */
  XAU_USD = 'xau_usd',
  /** Bạc thế giới, USD/ounce */
  XAG_USD = 'xag_usd',
  /** Tỷ giá USD Vietcombank, đ/USD (giaMuaVao = mua tiền mặt, giaBanRa = bán) */
  USD_VND = 'usd_vnd',
  /** Tỷ giá USDT, đ/USDT (CoinGecko, lấy cùng giá tiền số): quy danh mục tiền số ra đồng */
  USDT_VND = 'usdt_vnd',
}

/** Ký hiệu kim loại ở gold-api.com theo mã thế giới */
export const KY_HIEU_THE_GIOI: Partial<Record<EMA_THE_GIOI, string>> = {
  [EMA_THE_GIOI.XAU_USD]: 'XAU',
  [EMA_THE_GIOI.XAG_USD]: 'XAG',
};

/** 1 troy ounce (đơn vị giá kim loại thế giới) = 31,1034768 g */
export const GRAM_MOI_OUNCE = 31.1034768;

/** Giá vàng/bạc thế giới giao ngay (gold-api.com, miễn phí, không cần key): + ký hiệu XAU/XAG */
export const URL_GIA_THE_GIOI = 'https://api.gold-api.com/price/';
/** Tỷ giá Vietcombank dạng XML (công khai, VCB yêu cầu tối đa 1 lần / 5 phút) */
export const URL_TY_GIA_VIETCOMBANK =
  'https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx';

/** Giá lấy cách đây quá khoảng này thì vào tab Đầu tư tự lấy lại */
export const THOI_GIAN_GIA_CU = 5 * 60 * 1000;

/** 1 sản phẩm của 1 loại tài sản (maSanPham của giao dịch). Mã của app, không phụ thuộc nguồn giá */
export interface ISanPhamDauTu {
  ma: string;
  ten: string;
  tenNgan: string;
  /** Mã sản phẩm ở nguồn giá tự động. null => không có giá tự động, nhập tay */
  maNguon: string | null;
}

/** Đơn vị nhập số lượng. heSo = số đơn vị gốc trong 1 đơn vị này */
export interface IDonViDauTu {
  ma: string;
  nhan: string;
  heSo: number;
}

/**
 * Cấu hình 1 loại tài sản có danh mục: màn hình, form, bảng giá dùng chung đọc cấu hình này.
 * Số lượng lưu DB theo đơn vị gốc (dsDonVi[0], heSo 1), đơn giá + phí theo tienTe / đơn vị gốc
 */
export interface ICauHinhDauTu {
  loaiTaiSan: TLoaiDauTu;
  ten: string; // "Vàng"
  tenThuong: string; // "vàng"
  /** Mô tả ngắn khi chọn danh mục ở tab Đầu tư ("Giá PNJ, tính theo chỉ") */
  moTaNgan: string;
  icon: MaterialCommunityIconProps['name'];
  tienTe: ETIEN_TE;
  /** Số chữ số lẻ tối đa của số lượng (vàng, bạc: 4; tiền số: 8) */
  soLeSoLuong: number;
  /** Đơn vị nhập, phần tử đầu là đơn vị gốc */
  dsDonVi: IDonViDauTu[];
  /** Đơn vị là chính sản phẩm (tiền số: "0,5 BTC", dùng tenNgan), không cộng số lượng các sản phẩm */
  donViTheoSanPham?: boolean;
  /** Chỉ có 1 giá thị trường (giaBanRa null, có % 24h), không có giá tiệm mua vào / bán ra */
  motGia?: boolean;
  /** Cho thêm sản phẩm ngoài dsSanPham (tiền số: chip "+ Coin khác" ở form giao dịch), lưu ở bảng san_pham_dau_tu */
  choThemSanPham?: boolean;
  /** Form giao dịch cho nhập tổng tiền thay đơn giá */
  choNhapTongTien?: boolean;
  /** Hiện nút Nhập CSV (file lịch sử lệnh của sàn) + Xuất CSV ở tab Giao dịch (chỉ tiền số) */
  choNhapXuatCsv?: boolean;
  /** Hiện kèm đơn vị phụ khi số lượng >= nguong (vàng: "25 chỉ (2,5 lượng)") */
  donViPhu?: IDonViDauTu & { nguong: number };
  /** Gợi ý quy đổi dưới ô số lượng */
  goiYDonVi?: string;
  /** Kim loại: số gram của 1 đơn vị gốc (quy đổi giá thế giới) */
  gramMoiDonViGoc?: number;
  dsSanPham: ISanPhamDauTu[];
  maSanPhamMacDinh: string;
  /** Nguồn giá tự động */
  nguonGia: ENGUON_GIA;
  tenNguonGia: string; // "PNJ (TP.HCM)"
  /** Giá thế giới tương ứng (không có => ẩn khung giá thế giới) */
  maTheGioi?: EMA_THE_GIOI;
  tenTheGioi?: string; // "Vàng thế giới (XAU)"
  /** Sản phẩm hiện giá ở card tab Đầu tư + so chênh lệch với giá thế giới (theo giá bán ra) */
  maSoSanh: string;
  /** Câu giải thích cách định giá ở tab Giao dịch */
  ghiChuDinhGia: string;
  goiYNoiGiaoDich: string;
  goiYGhiChu: string;
}
