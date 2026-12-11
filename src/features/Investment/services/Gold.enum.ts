/** Loại tài sản đầu tư (lưu SQLite dạng chuỗi). Sau này: bạc, crypto... */
export enum ELOAI_TAI_SAN {
  VANG = 'vang',
  /** Giá tham chiếu thế giới (vàng XAU/USD, tỷ giá USD), chỉ lưu lịch sử giá, không giao dịch */
  THE_GIOI = 'the_gioi',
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
  PNJ = 'pnj',
  TAY = 'tay', // người dùng tự nhập
  GOLD_API = 'gold_api', // giá vàng thế giới gold-api.com
  VIETCOMBANK = 'vietcombank', // tỷ giá Vietcombank
}

/** Mã sản phẩm của loại tài sản THE_GIOI */
export enum EMA_THE_GIOI {
  /** Vàng thế giới, USD/ounce (giaMuaVao = giá giao ngay, giaBanRa null) */
  XAU_USD = 'xau_usd',
  /** Tỷ giá USD Vietcombank, đ/USD (giaMuaVao = mua tiền mặt, giaBanRa = bán) */
  USD_VND = 'usd_vnd',
}

/** Loại vàng (maSanPham của giao dịch vàng). Mã của app, không phụ thuộc mã nguồn giá */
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

export interface ILoaiVang {
  ma: ELOAI_VANG;
  ten: string;
  tenNgan: string;
  /** Mã sản phẩm ở bảng giá PNJ (masp). null => không có giá tự động, nhập tay */
  maPnj: string | null;
}

/** Thứ tự hiển thị ở form, bảng giá */
export const DS_LOAI_VANG: ILoaiVang[] = [
  { ma: ELOAI_VANG.MIENG_SJC, ten: 'Vàng miếng SJC 999.9', tenNgan: 'SJC miếng', maPnj: 'SJC' },
  { ma: ELOAI_VANG.NHAN_9999, ten: 'Nhẫn trơn 999.9', tenNgan: 'Nhẫn 999.9', maPnj: 'N24K' },
  {
    ma: ELOAI_VANG.NU_TRANG_9999,
    ten: 'Vàng nữ trang 999.9 (24K)',
    tenNgan: 'Nữ trang 24K',
    maPnj: '24K',
  },
  { ma: ELOAI_VANG.VANG_22K, ten: 'Vàng 916 (22K)', tenNgan: 'Vàng 22K', maPnj: '22K' },
  { ma: ELOAI_VANG.VANG_18K, ten: 'Vàng 750 (18K)', tenNgan: 'Vàng 18K', maPnj: '75' },
  { ma: ELOAI_VANG.VANG_14K, ten: 'Vàng 585 (14K)', tenNgan: 'Vàng 14K', maPnj: '58.5' },
  { ma: ELOAI_VANG.VANG_10K, ten: 'Vàng 416 (10K)', tenNgan: 'Vàng 10K', maPnj: '41' },
  { ma: ELOAI_VANG.KHAC, ten: 'Vàng khác (tự nhập giá)', tenNgan: 'Vàng khác', maPnj: null },
];

export const LOAI_VANG_THEO_MA = Object.fromEntries(
  DS_LOAI_VANG.map((item) => [item.ma, item])
) as Record<ELOAI_VANG, ILoaiVang>;

/** Đơn vị nhập số lượng vàng. Lưu DB luôn theo chỉ */
export enum EDON_VI_VANG {
  CHI = 'chi',
  LUONG = 'luong',
  GRAM = 'gram',
}

/** 1 chỉ = 3,75 g */
export const GRAM_MOI_CHI = 3.75;
/** 1 troy ounce (đơn vị giá vàng thế giới) = 31,1034768 g */
export const GRAM_MOI_OUNCE = 31.1034768;

/** Số chỉ của 1 đơn vị: 1 lượng (cây) = 10 chỉ, 1 chỉ = 3,75 g */
export const SO_CHI_MOI_DON_VI: Record<EDON_VI_VANG, number> = {
  [EDON_VI_VANG.CHI]: 1,
  [EDON_VI_VANG.LUONG]: 10,
  [EDON_VI_VANG.GRAM]: 1 / GRAM_MOI_CHI,
};

export const DON_VI_VANG_LABEL: Record<EDON_VI_VANG, string> = {
  [EDON_VI_VANG.CHI]: 'chỉ',
  [EDON_VI_VANG.LUONG]: 'lượng',
  [EDON_VI_VANG.GRAM]: 'gram',
};

/** Bảng giá vàng PNJ (endpoint công khai không chính thức của web PNJ, khu vực TP.HCM) */
export const URL_GIA_VANG_PNJ = 'https://edge-api.pnj.io/ecom-frontend/v1/get-gold-price?zone=00';
/** Giá PNJ tính theo nghìn đồng / chỉ */
export const HE_SO_GIA_PNJ = 1000;

/** Giá vàng thế giới XAU/USD giao ngay (gold-api.com, miễn phí, không cần key) */
export const URL_GIA_VANG_THE_GIOI = 'https://api.gold-api.com/price/XAU';
/** Tỷ giá Vietcombank dạng XML (công khai, VCB yêu cầu tối đa 1 lần / 5 phút) */
export const URL_TY_GIA_VIETCOMBANK =
  'https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx';

/** Giá lấy cách đây quá khoảng này thì vào tab Đầu tư tự lấy lại */
export const THOI_GIAN_GIA_CU = 5 * 60 * 1000;
