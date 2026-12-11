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
