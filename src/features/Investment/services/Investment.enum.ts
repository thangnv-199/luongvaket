import type { MaterialCommunityIconProps } from 'src/components/Icons';

/** Loại tài sản (lưu SQLite dạng chuỗi ở giao_dich_dau_tu / gia_tai_san) */
export enum ELOAI_TAI_SAN {
  VANG = 'vang',
  BAC = 'bac',
  /** Giá tham chiếu thế giới (XAU, XAG, tỷ giá USD), chỉ lưu lịch sử giá, không giao dịch */
  THE_GIOI = 'the_gioi',
}

/** Loại tài sản có danh mục (mua bán được). Thêm loại mới: thêm vào đây + cấu hình ở Investment.config */
export type TLoaiDauTu = ELOAI_TAI_SAN.VANG | ELOAI_TAI_SAN.BAC;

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
}

/** Mã sản phẩm của loại tài sản THE_GIOI */
export enum EMA_THE_GIOI {
  /** Vàng thế giới, USD/ounce (giaMuaVao = giá giao ngay, giaBanRa null) */
  XAU_USD = 'xau_usd',
  /** Bạc thế giới, USD/ounce */
  XAG_USD = 'xag_usd',
  /** Tỷ giá USD Vietcombank, đ/USD (giaMuaVao = mua tiền mặt, giaBanRa = bán) */
  USD_VND = 'usd_vnd',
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
 * Số lượng lưu DB theo đơn vị gốc (dsDonVi[0], heSo 1), đơn giá theo đồng / đơn vị gốc
 */
export interface ICauHinhDauTu {
  loaiTaiSan: TLoaiDauTu;
  ten: string; // "Vàng"
  tenThuong: string; // "vàng"
  icon: MaterialCommunityIconProps['name'];
  /** Đơn vị nhập, phần tử đầu là đơn vị gốc */
  dsDonVi: IDonViDauTu[];
  /** Hiện kèm đơn vị phụ khi số lượng >= nguong (vàng: "25 chỉ (2,5 lượng)") */
  donViPhu?: IDonViDauTu & { nguong: number };
  /** Gợi ý quy đổi dưới ô số lượng */
  goiYDonVi: string;
  gramMoiDonViGoc: number;
  dsSanPham: ISanPhamDauTu[];
  maSanPhamMacDinh: string;
  /** Nguồn giá tự động */
  nguonGia: ENGUON_GIA;
  tenNguonGia: string; // "PNJ (TP.HCM)"
  /** Giá thế giới tương ứng */
  maTheGioi: EMA_THE_GIOI;
  tenTheGioi: string; // "Vàng thế giới (XAU)"
  /** Sản phẩm so chênh lệch với giá thế giới (theo giá bán ra) */
  maSoSanh: string;
  goiYNoiGiaoDich: string;
  goiYGhiChu: string;
}
