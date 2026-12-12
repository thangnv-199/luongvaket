// Chỉ import type/hằng số (không kéo theo SQLite) để test được thuần JS
import { MA_COINGECKO_USDT, SO_LE_GIA_USDT } from '../services/Crypto.enum';
import type {
  IBieuDoGiaResponse,
  IChiTietCoin,
  IChiTietCoinResponse,
  IDiemGia,
  IDinhDayCoin,
  ICoinTheoDoiResponse,
  ICoinThiTruong,
  IGiaCoinTheoDoi,
  INenGia,
  TNenGiaResponse,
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

const soHopLe = (so: unknown): number | null =>
  typeof so === 'number' && Number.isFinite(so) ? so : null;

/** Giá USD dương => giá USDT đã làm tròn, không thì null */
const giaUsdt = (so: unknown) => {
  const gia = soHopLe(so);
  return gia !== null && gia > 0 ? lamTronGiaUsdt(gia) : null;
};

/** Phần trăm làm tròn 2 số lẻ */
const phanTram = (so: unknown) => {
  const giaTri = soHopLe(so);
  return giaTri === null ? null : Math.round(giaTri * 100) / 100;
};

/** URL http(s) đầu tiên không rỗng */
const urlDau = (ds: (string | null | undefined)[] | null | undefined) =>
  (ds ?? []).map((item) => item?.trim() ?? '').find((item) => /^https?:\/\//i.test(item)) ?? null;

/** Mô tả CoinGecko (có thẻ <a>, xuống dòng \r\n) => chữ thường, bỏ thẻ, giải mã ký tự HTML cơ bản */
export const lamSachMoTa = (html?: string | null) =>
  (html ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** Body /coins/{id} của CoinGecko => chi tiết coin (giá USDT, coi 1 USD = 1 USDT) */
export const chuyenChiTietCoin = (body: IChiTietCoinResponse): IChiTietCoin => {
  const m = body.market_data ?? {};
  const gia = giaUsdt(m.current_price?.usd);
  const dinhDay = (
    giaMoc: unknown,
    phanTramMoc: unknown,
    ngay?: string | null
  ): IDinhDayCoin | null => {
    const giaTri = giaUsdt(giaMoc);
    return giaTri === null
      ? null
      : { gia: giaTri, phanTramSoVoiHienTai: phanTram(phanTramMoc), ngay: ngay || null };
  };
  const moTaVi = lamSachMoTa(body.description?.vi);
  const moTaEn = lamSachMoTa(body.description?.en);
  const giaVnd = soHopLe(m.current_price?.vnd);

  return {
    ma: body.id,
    ten: body.name,
    tenNgan: body.symbol.toUpperCase(),
    hang: soHopLe(body.market_cap_rank),
    logo: body.image?.large || body.image?.small || null,
    gia,
    giaVnd: giaVnd !== null && giaVnd > 0 ? giaVnd : null,
    phanTram: {
      ngay: phanTram(m.price_change_percentage_24h),
      tuan: phanTram(m.price_change_percentage_7d),
      thang: phanTram(m.price_change_percentage_30d),
      nam: phanTram(m.price_change_percentage_1y),
    },
    cao24h: giaUsdt(m.high_24h?.usd),
    thap24h: giaUsdt(m.low_24h?.usd),
    dinh: dinhDay(m.ath?.usd, m.ath_change_percentage?.usd, m.ath_date?.usd),
    day: dinhDay(m.atl?.usd, m.atl_change_percentage?.usd, m.atl_date?.usd),
    vonHoa: soHopLe(m.market_cap?.usd) || null,
    vonHoaPhaLoangHoanToan: soHopLe(m.fully_diluted_valuation?.usd) || null,
    khoiLuong24h: soHopLe(m.total_volume?.usd) || null,
    cungLuuHanh: soHopLe(m.circulating_supply) || null,
    tongCung: soHopLe(m.total_supply) || null,
    cungToiDa: soHopLe(m.max_supply) || null,
    dsDanhMuc: (body.categories ?? []).filter((item): item is string => !!item?.trim()),
    moTa: moTaVi || moTaEn,
    moTaTiengViet: !!moTaVi,
    website: urlDau(body.links?.homepage),
    whitepaper: urlDau([body.links?.whitepaper]),
    explorer: urlDau(body.links?.blockchain_site),
    ngayRaMat: body.genesis_date || null,
    capNhatLuc: m.last_updated || body.last_updated || null,
  };
};

/** Body /coins/{id}/market_chart => điểm giá theo thời gian tăng dần, bỏ điểm lỗi */
export const chuyenBieuDoGia = (body: IBieuDoGiaResponse): IDiemGia[] =>
  (Array.isArray(body?.prices) ? body.prices : [])
    .filter(
      (item) =>
        Array.isArray(item) && Number.isFinite(item[0]) && Number.isFinite(item[1]) && item[1] > 0
    )
    .map(([luc, gia]) => ({ luc, gia }))
    .sort((a, b) => a.luc - b.luc);

/** Số lớn rút gọn kèm đơn vị tiếng Việt: 1,54 nghìn tỷ / 236,3 triệu / 12,5 nghìn */
export const formatSoRutGon = (so: number) => {
  const am = so < 0 ? '-' : '';
  const giaTri = Math.abs(so);
  const MOC: [number, string][] = [
    [1e12, ' nghìn tỷ'],
    [1e9, ' tỷ'],
    [1e6, ' triệu'],
    [1e3, ' nghìn'],
  ];
  for (const [moc, nhan] of MOC) {
    if (giaTri >= moc) {
      const rutGon = giaTri / moc;
      const soLe = rutGon >= 100 ? 0 : rutGon >= 10 ? 1 : 2;
      return `${am}${(Math.round(rutGon * 10 ** soLe) / 10 ** soLe)
        .toString()
        .replace('.', ',')}${nhan}`;
    }
  }
  return `${am}${(Math.round(giaTri * 100) / 100).toString().replace('.', ',')}`;
};

/**
 * Body /coins/{id}/ohlc => nến tăng dần theo thời gian. Thời điểm CoinGecko trả là lúc đóng nến, độ dài
 * nến lấy theo khoảng cách nhỏ nhất giữa 2 nến liền nhau (30 phút / 4 giờ / 4 ngày tuỳ khung)
 */
export const chuyenNenGia = (body: TNenGiaResponse): INenGia[] => {
  const ds = (Array.isArray(body) ? body : [])
    .filter(
      (item) =>
        Array.isArray(item) && item.length >= 5 && item.every(Number.isFinite) && item[4] > 0
    )
    .sort((a, b) => a[0] - b[0]);
  let doDai = Infinity;
  for (let i = 1; i < ds.length; i++) doDai = Math.min(doDai, ds[i][0] - ds[i - 1][0]);
  if (!Number.isFinite(doDai) || doDai <= 0) doDai = 0;
  return ds.map(([ketThuc, mo, cao, thap, dong]) => ({
    batDau: ketThuc - doDai,
    ketThuc,
    mo,
    cao,
    thap,
    dong,
  }));
};

/**
 * Nến chứa thời điểm `luc` (batDau < luc <= ketThuc). Sau nến cuối (CoinGecko trả nến trễ vài giờ
 * đến vài ngày) => dựng nến tạm tính từ điểm giá của biểu đồ: mở = đóng của nến cuối, đóng = điểm giá
 * tại `luc`, cao / thấp theo các điểm giá trong khoảng. Trước nến đầu / chưa có nến => null
 */
export const timNenTheoLuc = (
  dsNen: INenGia[],
  dsDiem: IDiemGia[],
  luc: number
): INenGia | null => {
  if (!dsNen.length) return null;
  const nen = dsNen.find((item) => item.batDau < luc && luc <= item.ketThuc);
  if (nen) return nen;
  const cuoi = dsNen[dsNen.length - 1];
  if (luc <= cuoi.ketThuc) return null;
  const dsGia = [
    cuoi.dong,
    ...dsDiem.filter((item) => item.luc > cuoi.ketThuc && item.luc <= luc).map((item) => item.gia),
  ];
  return {
    batDau: cuoi.ketThuc,
    ketThuc: luc,
    mo: cuoi.dong,
    cao: Math.max(...dsGia),
    thap: Math.min(...dsGia),
    dong: dsGia[dsGia.length - 1],
    tamTinh: true,
  };
};

/** Rút gọn dãy số còn tối đa `toiDa` điểm (lấy đều, giữ điểm đầu và cuối) cho đồ thị nhỏ */
export const rutGonDiem = (ds: number[], toiDa = 42) => {
  if (ds.length <= toiDa) return ds;
  const buoc = (ds.length - 1) / (toiDa - 1);
  return Array.from({ length: toiDa }, (_, i) => ds[Math.round(i * buoc)]);
};

/**
 * Body /coins/markets (ids, sparkline, % 24h + 7d) => giá coin theo dõi theo mã. Coin CoinGecko không
 * trả về (bị gỡ, sai id) thì không có trong kết quả
 */
export const chuyenGiaCoinTheoDoi = (
  body: ICoinTheoDoiResponse[]
): Record<string, IGiaCoinTheoDoi> =>
  Object.fromEntries(
    (Array.isArray(body) ? body : []).map((item) => [
      item.id,
      {
        ma: item.id,
        logo: item.image || null,
        gia: giaUsdt(item.current_price),
        hang: soHopLe(item.market_cap_rank),
        phanTram24h: phanTram(item.price_change_percentage_24h_in_currency),
        phanTram7d: phanTram(item.price_change_percentage_7d_in_currency),
        dsGia7d: rutGonDiem(
          (item.sparkline_in_7d?.price ?? []).filter((gia) => Number.isFinite(gia) && gia > 0)
        ),
      },
    ])
  );
