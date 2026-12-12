import {
  ELOAI_TAI_SAN,
  ENGUON_GIA,
  ETIEN_TE,
  ICauHinhDauTu,
  ISanPhamDauTu,
} from './Investment.enum';

/** CoinGecko API công khai (không cần key, giới hạn vài chục lần / phút nên chỉ lấy theo THOI_GIAN_GIA_CU) */
export const URL_COINGECKO = 'https://api.coingecko.com/api/v3';
/** Id CoinGecko của USDT: lấy kèm để có tỷ giá USDT/VND */
export const MA_COINGECKO_USDT = 'tether';
/** Số coin mỗi trang của bảng giá thị trường (/coins/markets, theo vốn hoá giảm dần) */
export const SO_COIN_MOI_TRANG = 50;
/** Số chữ số lẻ tối đa của đơn giá USDT (coin giá rất nhỏ như PEPE ~0,00001) */
export const SO_LE_GIA_USDT = 8;

/** Coin có sẵn (mã = id CoinGecko). Coin khác: người dùng tìm thêm, lưu ở bảng san_pham_dau_tu */
const coin = (ma: string, ten: string, tenNgan: string): ISanPhamDauTu => ({
  ma,
  ten,
  tenNgan,
  maNguon: ma,
});

export const DS_COIN_CO_SAN: ISanPhamDauTu[] = [
  coin('bitcoin', 'Bitcoin', 'BTC'),
  coin('ethereum', 'Ethereum', 'ETH'),
  coin('binancecoin', 'BNB', 'BNB'),
  coin('solana', 'Solana', 'SOL'),
  coin('ripple', 'XRP', 'XRP'),
  coin('dogecoin', 'Dogecoin', 'DOGE'),
  coin('the-open-network', 'Toncoin', 'TON'),
  coin('cardano', 'Cardano', 'ADA'),
  coin('tron', 'TRON', 'TRX'),
  coin('chainlink', 'Chainlink', 'LINK'),
];

export const CAU_HINH_TIEN_SO: ICauHinhDauTu = {
  loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO,
  ten: 'Tiền số',
  tenThuong: 'tiền số',
  moTaNgan: 'Giá CoinGecko, tính theo USDT',
  icon: 'bitcoin',
  tienTe: ETIEN_TE.USDT,
  soLeSoLuong: 8,
  dsDonVi: [{ ma: 'coin', nhan: 'coin', heSo: 1 }],
  donViTheoSanPham: true,
  goiYDonVi: 'Nhập số coin thực nhận (sàn trừ phí bằng coin thì nhập số sau phí)',
  motGia: true,
  choThemSanPham: true,
  choNhapTongTien: true,
  choNhapXuatCsv: true,
  dsSanPham: DS_COIN_CO_SAN,
  maSanPhamMacDinh: 'bitcoin',
  nguonGia: ENGUON_GIA.COINGECKO,
  tenNguonGia: 'CoinGecko',
  maSoSanh: 'bitcoin',
  goiYNoiGiaoDich: 'VD: Binance, OKX, Bybit',
  goiYGhiChu: 'VD: DCA hằng tuần',
  ghiChuDinhGia:
    'Giá trị tiền số đang giữ tính theo giá thị trường hiện tại (CoinGecko, USDT), chưa trừ phí khi bán.',
};

/** Khung thời gian biểu đồ giá ở màn chi tiết coin (API công khai chỉ cho tối đa 365 ngày) */
export enum EKHUNG_BIEU_DO {
  NGAY = '1',
  TUAN = '7',
  THANG = '30',
  NAM = '365',
}

export const DS_KHUNG_BIEU_DO: { ma: EKHUNG_BIEU_DO; nhan: string }[] = [
  { ma: EKHUNG_BIEU_DO.NGAY, nhan: '24h' },
  { ma: EKHUNG_BIEU_DO.TUAN, nhan: '7 ngày' },
  { ma: EKHUNG_BIEU_DO.THANG, nhan: '30 ngày' },
  { ma: EKHUNG_BIEU_DO.NAM, nhan: '1 năm' },
];
