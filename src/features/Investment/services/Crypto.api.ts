import axios from 'axios';
import { chuyenGiaCoinGecko, chuyenKetQuaTimCoin } from '../utils/crypto';
import { DS_COIN_CO_SAN, MA_COINGECKO_USDT, URL_COINGECKO } from './Crypto.enum';
import { getSanPhamThem, ghiGia } from './Investment.api';
import { ELOAI_TAI_SAN, EMA_THE_GIOI, ENGUON_GIA } from './Investment.enum';
import { IGiaCoinGeckoResponse, IKetQuaTimCoin, ITimCoinGeckoResponse } from './Investment.type';

/**
 * Lấy giá USD + % 24h của coin có sẵn và coin tự thêm (CoinGecko, 1 lần gọi), lưu lịch sử giá theo
 * USDT (coi 1 USD = 1 USDT). Lấy kèm USDT theo đồng => lưu tỷ giá USDT_VND (loại THE_GIOI) để quy
 * danh mục tiền số ra đồng ở thẻ tổng tài sản. Trả về thời điểm lấy (ISO)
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
