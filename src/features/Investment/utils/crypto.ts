// Chỉ import type/hằng số (không kéo theo SQLite) để test được thuần JS
import { MA_COINGECKO_USDT, SO_LE_GIA_USDT } from '../services/Crypto.enum';
import type {
  ICoinThiTruong,
  ICoinThiTruongResponse,
  IGiaCoinGeckoResponse,
  IGiaMoi,
  IKetQuaTimCoin,
  ITimCoinGeckoResponse,
} from '../services/Investment.type';

/** Làm tròn giá USDT tới SO_LE_GIA_USDT chữ số lẻ */
export const lamTronGiaUsdt = (gia: number) =>
  Math.round(gia * 10 ** SO_LE_GIA_USDT) / 10 ** SO_LE_GIA_USDT;

/**
 * Body /simple/price của CoinGecko => giá từng coin theo USDT (giaMuaVao, giaBanRa null, % 24h) và tỷ
 * giá USDT/VND (giá vnd của tether). Coin không có giá USD hợp lệ thì bỏ qua
 */
export const chuyenGiaCoinGecko = (
  body: IGiaCoinGeckoResponse
): { dsGia: IGiaMoi[]; tyGiaUsdt: IGiaMoi | null } => {
  const niemYet = (giay?: number) => (giay ? new Date(giay * 1000).toISOString() : null);
  const dsGia = Object.entries(body ?? {}).flatMap(([ma, gia]) =>
    gia?.usd && gia.usd > 0
      ? [
          {
            maSanPham: ma,
            giaMuaVao: lamTronGiaUsdt(gia.usd),
            giaBanRa: null,
            niemYetLuc: niemYet(gia.last_updated_at),
            phanTram24h:
              typeof gia.usd_24h_change === 'number'
                ? Math.round(gia.usd_24h_change * 100) / 100
                : null,
          },
        ]
      : []
  );
  const usdt = body?.[MA_COINGECKO_USDT];
  const tyGiaUsdt =
    usdt?.vnd && usdt.vnd > 0
      ? {
          maSanPham: MA_COINGECKO_USDT,
          giaMuaVao: Math.round(usdt.vnd),
          giaBanRa: null,
          niemYetLuc: niemYet(usdt.last_updated_at),
        }
      : null;
  return { dsGia, tyGiaUsdt };
};

/**
 * Từ khoá tìm coin: bỏ dấu tiếng Việt (bàn phím Telex hay biến "pepe" thành "pêp"), gộp khoảng trắng
 */
export const chuanHoaTuKhoaCoin = (tuKhoa: string) =>
  tuKhoa
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/\s+/g, ' ')
    .trim();

/** Body /search của CoinGecko => tối đa 20 coin, giữ thứ tự liên quan CoinGecko trả về */
export const chuyenKetQuaTimCoin = (body: ITimCoinGeckoResponse): IKetQuaTimCoin[] =>
  (body?.coins ?? [])
    .map((item) => ({
      ma: item.id,
      ten: item.name,
      tenNgan: item.symbol.toUpperCase(),
      hang: item.market_cap_rank ?? null,
    }))
    .slice(0, 20);

/**
 * Body /coins/markets của CoinGecko => coin theo thứ tự trả về, giá làm tròn USDT, % 24h 1 số lẻ (đúng
 * số hiển thị: -0,03% => 0, không tô đỏ / thêm dấu +)
 */
export const chuyenThiTruongCoin = (body: ICoinThiTruongResponse[]): ICoinThiTruong[] =>
  (Array.isArray(body) ? body : []).map((item) => ({
    ma: item.id,
    ten: item.name,
    tenNgan: item.symbol.toUpperCase(),
    hang: item.market_cap_rank ?? null,
    gia:
      typeof item.current_price === 'number' && item.current_price > 0
        ? lamTronGiaUsdt(item.current_price)
        : null,
    phanTram24h:
      typeof item.price_change_percentage_24h === 'number'
        ? Math.round(item.price_change_percentage_24h * 10) / 10 || 0
        : null,
  }));
