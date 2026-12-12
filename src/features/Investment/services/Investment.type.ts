import { ELOAI_GIAO_DICH, ELOAI_TAI_SAN, ENGUON_GIA } from './Investment.enum';

/** 1 giao dịch mua/bán tài sản (bảng giao_dich_dau_tu). soLuong theo đơn vị gốc, donGia đ/đơn vị gốc */
export interface IGiaoDichDauTu {
  id: number;
  loaiTaiSan: ELOAI_TAI_SAN;
  maSanPham: string;
  loaiGiaoDich: ELOAI_GIAO_DICH;
  soLuong: number;
  donGia: number;
  phi: number;
  ngay: string; // YYYY-MM-DD
  noiGiaoDich: string | null;
  ghiChu: string | null;
  taoLuc: string;
  capNhatLuc: string;
}

/** Payload thêm/sửa giao dịch: có id => sửa */
export type ILuuGiaoDichPayload = Omit<IGiaoDichDauTu, 'id' | 'taoLuc' | 'capNhatLuc'> & {
  id?: number;
};

/** 1 mức giá (bảng gia_tai_san), theo đơn vị gốc */
export interface IGiaTaiSan {
  id: number;
  loaiTaiSan: ELOAI_TAI_SAN;
  maSanPham: string;
  giaMuaVao: number;
  giaBanRa: number | null;
  nguon: ENGUON_GIA;
  niemYetLuc: string | null; // ISO
  /** % thay đổi 24h theo nguồn (tiền số), không có => null */
  phanTram24h: number | null;
  tuLuc: string; // ISO
  denLuc: string; // ISO
}

/** Giá vừa lấy từ nguồn, chưa lưu */
export type IGiaMoi = Pick<IGiaTaiSan, 'maSanPham' | 'giaMuaVao' | 'giaBanRa' | 'niemYetLuc'> &
  Partial<Pick<IGiaTaiSan, 'phanTram24h'>>;

/** Payload nhập giá tay */
export type INhapGiaTayPayload = Pick<
  IGiaTaiSan,
  'loaiTaiSan' | 'maSanPham' | 'giaMuaVao' | 'giaBanRa'
>;

/** Sản phẩm người dùng tự thêm (bảng san_pham_dau_tu, tiền số: coin tìm trên CoinGecko) */
export interface ISanPhamThem {
  loaiTaiSan: ELOAI_TAI_SAN;
  ma: string;
  ten: string;
  tenNgan: string;
  maNguon: string | null;
}

/** Body /simple/price của CoinGecko: id => { usd, vnd?, usd_24h_change?, last_updated_at? } */
export type IGiaCoinGeckoResponse = Record<
  string,
  { usd?: number; vnd?: number; usd_24h_change?: number | null; last_updated_at?: number }
>;

/** Body /search của CoinGecko (phần dùng tới) */
export interface ITimCoinGeckoResponse {
  coins?: {
    id: string;
    name: string;
    symbol: string;
    market_cap_rank: number | null;
    thumb?: string;
  }[];
}

/** 1 kết quả tìm coin */
export interface IKetQuaTimCoin {
  ma: string;
  ten: string;
  tenNgan: string;
  hang: number | null;
}

/** 1 phần tử body /coins/markets của CoinGecko (phần dùng tới) */
export interface ICoinThiTruongResponse {
  id: string;
  symbol: string;
  name: string;
  current_price: number | null;
  price_change_percentage_24h: number | null;
  market_cap_rank: number | null;
}

/** 1 coin trong bảng giá thị trường (giá USDT, coi 1 USD = 1 USDT) */
export interface ICoinThiTruong {
  ma: string;
  ten: string;
  tenNgan: string;
  hang: number | null;
  gia: number | null;
  phanTram24h: number | null;
}

/** Body giá kim loại thế giới gold-api.com (phần dùng tới) */
export interface IGiaTheGioiResponse {
  price: number; // USD/ounce
  updatedAt?: string; // ISO
}

/** Giá theo USD + VND của 1 trường market_data CoinGecko */
interface IGiaUsdVnd {
  usd?: number | null;
  vnd?: number | null;
}

/** Body /coins/{id} của CoinGecko (phần dùng tới) */
export interface IChiTietCoinResponse {
  id: string;
  symbol: string;
  name: string;
  categories?: (string | null)[] | null;
  description?: { en?: string | null; vi?: string | null } | null;
  links?: {
    homepage?: (string | null)[] | null;
    whitepaper?: string | null;
    blockchain_site?: (string | null)[] | null;
  } | null;
  image?: { thumb?: string; small?: string; large?: string } | null;
  genesis_date?: string | null;
  market_cap_rank?: number | null;
  market_data?: {
    current_price?: IGiaUsdVnd;
    ath?: IGiaUsdVnd;
    ath_change_percentage?: IGiaUsdVnd;
    ath_date?: { usd?: string | null };
    atl?: IGiaUsdVnd;
    atl_change_percentage?: IGiaUsdVnd;
    atl_date?: { usd?: string | null };
    market_cap?: IGiaUsdVnd;
    fully_diluted_valuation?: IGiaUsdVnd;
    total_volume?: IGiaUsdVnd;
    high_24h?: IGiaUsdVnd;
    low_24h?: IGiaUsdVnd;
    price_change_percentage_24h?: number | null;
    price_change_percentage_7d?: number | null;
    price_change_percentage_30d?: number | null;
    price_change_percentage_1y?: number | null;
    circulating_supply?: number | null;
    total_supply?: number | null;
    max_supply?: number | null;
    last_updated?: string | null;
  } | null;
  last_updated?: string | null;
}

/** Đỉnh / đáy mọi thời đại của 1 coin (giá USDT) */
export interface IDinhDayCoin {
  gia: number;
  phanTramSoVoiHienTai: number | null; // giá hiện tại so với đỉnh / đáy (%)
  ngay: string | null; // ISO
}

/** Chi tiết 1 coin (CoinGecko), giá theo USDT (coi 1 USD = 1 USDT). Thiếu số liệu => null */
export interface IChiTietCoin {
  ma: string;
  ten: string;
  tenNgan: string;
  hang: number | null;
  logo: string | null;
  gia: number | null;
  giaVnd: number | null;
  phanTram: {
    ngay: number | null; // 24h
    tuan: number | null; // 7 ngày
    thang: number | null; // 30 ngày
    nam: number | null; // 1 năm
  };
  cao24h: number | null;
  thap24h: number | null;
  dinh: IDinhDayCoin | null;
  day: IDinhDayCoin | null;
  vonHoa: number | null;
  vonHoaPhaLoangHoanToan: number | null;
  khoiLuong24h: number | null;
  cungLuuHanh: number | null;
  tongCung: number | null;
  cungToiDa: number | null;
  dsDanhMuc: string[];
  moTa: string; // chữ thường đã bỏ thẻ HTML, ưu tiên tiếng Việt; trống = không có
  moTaTiengViet: boolean;
  website: string | null;
  whitepaper: string | null;
  explorer: string | null;
  ngayRaMat: string | null; // YYYY-MM-DD
  capNhatLuc: string | null; // ISO
}

/** Body /coins/{id}/market_chart của CoinGecko: [thời điểm (ms), giá] */
export interface IBieuDoGiaResponse {
  prices?: [number, number][];
}

/** 1 điểm của biểu đồ giá */
export interface IDiemGia {
  luc: number; // ms
  gia: number; // USDT
}

/** Body /coins/{id}/ohlc của CoinGecko: [thời điểm đóng nến (ms), mở, cao, thấp, đóng] */
export type TNenGiaResponse = [number, number, number, number, number][];

/** 1 nến giá (USDT) */
export interface INenGia {
  batDau: number; // ms
  ketThuc: number; // ms, thời điểm đóng nến
  mo: number;
  cao: number;
  thap: number;
  dong: number;
  /** Nến đang chạy dựng từ điểm giá của biểu đồ (sau nến cuối của CoinGecko), cao / thấp gần đúng */
  tamTinh?: boolean;
}

/** 1 coin trong danh sách theo dõi (bảng coin_theo_doi) */
export interface ICoinTheoDoi {
  ma: string; // id CoinGecko
  ten: string;
  tenNgan: string;
  thuTu: number;
}

/** Body /coins/markets của CoinGecko kèm sparkline + % 7 ngày (phần dùng tới) */
export interface ICoinTheoDoiResponse {
  id: string;
  image?: string | null;
  current_price: number | null;
  market_cap_rank: number | null;
  price_change_percentage_24h_in_currency?: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  sparkline_in_7d?: { price?: number[] | null } | null;
}

/** Giá 1 coin theo dõi (USDT, coi 1 USD = 1 USDT) */
export interface IGiaCoinTheoDoi {
  ma: string;
  logo: string | null;
  gia: number | null;
  hang: number | null;
  phanTram24h: number | null;
  phanTram7d: number | null;
  /** Giá 7 ngày gần nhất (đã rút gọn số điểm) cho đồ thị nhỏ, cũ trước */
  dsGia7d: number[];
}
