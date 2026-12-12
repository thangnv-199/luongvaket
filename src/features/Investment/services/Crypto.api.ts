import axios from 'axios';
import {
  chuyenBieuDoGia,
  chuyenChiTietCoin,
  chuyenGiaCoinTheoDoi,
  chuyenGiaCoinGecko,
  chuyenKetQuaTimCoin,
  chuyenNenGia,
  chuyenThiTruongCoin,
} from '../utils/crypto';
import {
  DS_COIN_CO_SAN,
  EKHUNG_BIEU_DO,
  MA_COINGECKO_USDT,
  SO_COIN_MOI_TRANG,
  URL_COINGECKO,
} from './Crypto.enum';
import { getSanPhamThem, ghiGia } from './Investment.api';
import { ELOAI_TAI_SAN, EMA_THE_GIOI, ENGUON_GIA } from './Investment.enum';
import {
  IBieuDoGiaResponse,
  IChiTietCoin,
  IChiTietCoinResponse,
  ICoinTheoDoiResponse,
  IGiaCoinTheoDoi,
  IDiemGia,
  ICoinThiTruong,
  INenGia,
  TNenGiaResponse,
  ICoinThiTruongResponse,
  IGiaCoinGeckoResponse,
  IKetQuaTimCoin,
  ITimCoinGeckoResponse,
} from './Investment.type';

/**
 * Lấy giá USD + % 24h của coin có sẵn và coin tự thêm (CoinGecko, 1 lần gọi), lưu lịch sử giá theo
 * USDT (coi 1 USD = 1 USDT). Lấy kèm USDT theo đồng => lưu tỷ giá USDT_VND (loại THE_GIOI) để tham
 * khảo (không quy đổi danh mục tiền số sang đồng). Trả về thời điểm lấy (ISO)
 */
export const capNhatGiaTienSo = async (): Promise<string> => {
  const dsThem = await getSanPhamThem(ELOAI_TAI_SAN.TIEN_SO);
  const dsMa = [
    ...new Set([
      ...DS_COIN_CO_SAN.map((item) => item.maNguon!),
      ...dsThem.flatMap((item) => (item.maNguon ? [item.maNguon] : [])),
      MA_COINGECKO_USDT,
    ]),
  ];
  const { data } = await axios.get<IGiaCoinGeckoResponse>(`${URL_COINGECKO}/simple/price`, {
    params: {
      ids: dsMa.join(','),
      vs_currencies: 'usd,vnd',
      include_24hr_change: true,
      include_last_updated_at: true,
    },
    timeout: 15000,
  });
  const { dsGia, tyGiaUsdt } = chuyenGiaCoinGecko(data);
  if (!dsGia.length) throw new Error('Không lấy được giá tiền số');

  const luc = new Date().toISOString();
  for (const gia of dsGia) {
    await ghiGia(ELOAI_TAI_SAN.TIEN_SO, { ...gia, nguon: ENGUON_GIA.COINGECKO }, luc);
  }
  if (tyGiaUsdt) {
    await ghiGia(
      ELOAI_TAI_SAN.THE_GIOI,
      { ...tyGiaUsdt, maSanPham: EMA_THE_GIOI.USDT_VND, nguon: ENGUON_GIA.COINGECKO },
      luc
    );
  }
  return luc;
};

//Tìm coin theo tên / ký hiệu trên CoinGecko
export const timCoinKey = 'timCoin';
export const timCoin = async (tuKhoa: string): Promise<IKetQuaTimCoin[]> => {
  const { data } = await axios.get<ITimCoinGeckoResponse>(`${URL_COINGECKO}/search`, {
    params: { query: tuKhoa },
    timeout: 15000,
  });
  return chuyenKetQuaTimCoin(data);
};

/**
 * Bảng giá thị trường (CoinGecko /coins/markets): coin theo vốn hoá giảm dần, SO_COIN_MOI_TRANG coin
 * mỗi trang. Có tuKhoa => tìm theo mã / tên qua /search (chịu được chữ bị Telex bỏ dấu, vd. "pêp") rồi
 * lấy giá các coin tìm được (1 trang, vẫn xếp theo vốn hoá). Chỉ xem, không lưu SQLite
 */
export const layThiTruongCoinKey = 'layThiTruongCoin';
export const layThiTruongCoin = async ({
  trang,
  tuKhoa,
}: {
  trang: number;
  tuKhoa?: string;
}): Promise<ICoinThiTruong[]> => {
  let ids: string | undefined;
  if (tuKhoa) {
    const dsTim = await timCoin(tuKhoa);
    if (!dsTim.length) return [];
    ids = dsTim.map((item) => item.ma).join(',');
  }
  const { data } = await axios.get<ICoinThiTruongResponse[]>(`${URL_COINGECKO}/coins/markets`, {
    params: {
      vs_currency: 'usd',
      order: 'market_cap_desc',
      per_page: SO_COIN_MOI_TRANG,
      page: trang,
      price_change_percentage: '24h',
      ...(ids ? { ids } : {}),
    },
    timeout: 15000,
  });
  return chuyenThiTruongCoin(data);
};

/** Chi tiết 1 coin (CoinGecko /coins/{id}, bỏ tickers / cộng đồng / lập trình cho nhẹ). Chỉ xem */
export const layChiTietCoinKey = 'layChiTietCoin';
export const layChiTietCoin = async (ma: string): Promise<IChiTietCoin> => {
  const { data } = await axios.get<IChiTietCoinResponse>(
    `${URL_COINGECKO}/coins/${encodeURIComponent(ma)}`,
    {
      params: {
        localization: true,
        tickers: false,
        community_data: false,
        developer_data: false,
        sparkline: false,
      },
      timeout: 15000,
    }
  );
  return chuyenChiTietCoin(data);
};

/** Giá theo thời gian của 1 coin theo USD (CoinGecko /coins/{id}/market_chart), tối đa 365 ngày */
export const layBieuDoGiaKey = 'layBieuDoGia';
export const layBieuDoGia = async ({
  ma,
  khung,
}: {
  ma: string;
  khung: EKHUNG_BIEU_DO;
}): Promise<IDiemGia[]> => {
  const { data } = await axios.get<IBieuDoGiaResponse>(
    `${URL_COINGECKO}/coins/${encodeURIComponent(ma)}/market_chart`,
    { params: { vs_currency: 'usd', days: khung }, timeout: 15000 }
  );
  return chuyenBieuDoGia(data);
};

/**
 * Nến giá 1 coin theo USD (CoinGecko /coins/{id}/ohlc), dùng cho popup khi chạm biểu đồ. Độ dài nến do
 * CoinGecko chọn theo số ngày: 1 ngày => 30 phút, 7 / 30 ngày => 4 giờ, 365 ngày => 4 ngày
 */
export const layNenGiaKey = 'layNenGia';
export const layNenGia = async ({
  ma,
  khung,
}: {
  ma: string;
  khung: EKHUNG_BIEU_DO;
}): Promise<INenGia[]> => {
  const { data } = await axios.get<TNenGiaResponse>(
    `${URL_COINGECKO}/coins/${encodeURIComponent(ma)}/ohlc`,
    { params: { vs_currency: 'usd', days: khung }, timeout: 15000 }
  );
  return chuyenNenGia(data);
};

/**
 * Giá các coin theo dõi trong 1 lần gọi (CoinGecko /coins/markets?ids=), kèm % 24h, % 7 ngày và giá 7
 * ngày cho đồ thị nhỏ. Chỉ xem, không lưu SQLite
 */
export const layGiaCoinTheoDoiKey = 'layGiaCoinTheoDoi';
export const layGiaCoinTheoDoi = async (
  dsMa: string[]
): Promise<Record<string, IGiaCoinTheoDoi>> => {
  if (!dsMa.length) return {};
  const { data } = await axios.get<ICoinTheoDoiResponse[]>(`${URL_COINGECKO}/coins/markets`, {
    params: {
      vs_currency: 'usd',
      ids: dsMa.join(','),
      per_page: 250,
      sparkline: true,
      price_change_percentage: '24h,7d',
    },
    timeout: 15000,
  });
  return chuyenGiaCoinTheoDoi(data);
};
