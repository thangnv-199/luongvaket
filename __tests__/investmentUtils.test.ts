import moment from 'moment';
import 'moment/locale/vi';
import { CAU_HINH_TIEN_SO } from 'src/features/Investment/services/Crypto.enum';
import { CAU_HINH_VANG, ELOAI_VANG } from 'src/features/Investment/services/Gold.enum';
import {
  ELOAI_GIAO_DICH,
  EMA_THE_GIOI,
  ETIEN_TE,
} from 'src/features/Investment/services/Investment.enum';
import {
  CAU_HINH_BAC,
  ELOAI_BAC,
  LUONG_MOI_KG,
} from 'src/features/Investment/services/Silver.enum';
import {
  chuyenGiaTheGioi,
  chuyenTyGiaVietcombank,
  dinhGiaNamGiu,
  formatDonGia,
  formatGia,
  formatLaiLo,
  formatPhanTramLai,
  formatSoLuong,
  formatSoLuongKhiGo,
  formatSoThapPhan,
  formatTien,
  formatUsd,
  quyDoiGiaTheGioi,
  sangDonViGoc,
  soLuongBanVuot,
  soLuongSangSo,
  soSangChuoiNhap,
  tinhNamGiu,
  tongDanhMuc,
  tuDonViGoc,
  chuanHoaThuTu,
} from 'src/features/Investment/utils/common';
import {
  chuanHoaTuKhoaCoin,
  chuyenBieuDoGia,
  chuyenChiTietCoin,
  chuyenGiaCoinGecko,
  chuyenGiaCoinTheoDoi,
  chuyenKetQuaTimCoin,
  chuyenNenGia,
  chuyenThiTruongCoin,
  formatSoRutGon,
  lamSachMoTa,
  rutGonDiem,
  timNenTheoLuc,
} from 'src/features/Investment/utils/crypto';
import { chuyenGiaPnj } from 'src/features/Investment/utils/gold';
import { chuyenGiaPhuQuy, giaiMaHtml } from 'src/features/Investment/utils/silver';

const SJC = ELOAI_VANG.MIENG_SJC;
const NHAN = ELOAI_VANG.NHAN_9999;
let id = 0;
const gd = (
  maSanPham: string,
  loaiGiaoDich: ELOAI_GIAO_DICH,
  soLuong: number,
  donGia: number,
  ngay: string,
  phi = 0
) => ({ id: ++id, maSanPham, loaiGiaoDich, soLuong, donGia, phi, ngay });
const { MUA, BAN } = ELOAI_GIAO_DICH;

/** Hệ số đơn vị theo mã trong cấu hình */
const heSo = (cauHinh: typeof CAU_HINH_VANG, ma: string) =>
  cauHinh.dsDonVi.find((item) => item.ma === ma)!.heSo;

describe('quy đổi đơn vị', () => {
  it('vàng: lượng, gram sang chỉ và ngược lại', () => {
    expect(CAU_HINH_VANG.dsDonVi[0].nhan).toBe('chỉ');
    expect(sangDonViGoc(1, heSo(CAU_HINH_VANG, 'luong'))).toBe(10);
    expect(sangDonViGoc(7.5, heSo(CAU_HINH_VANG, 'gram'))).toBe(2);
    expect(sangDonViGoc(1, heSo(CAU_HINH_VANG, 'gram'))).toBe(0.2667);
    expect(tuDonViGoc(25, heSo(CAU_HINH_VANG, 'luong'))).toBe(2.5);
    expect(tuDonViGoc(2, heSo(CAU_HINH_VANG, 'gram'))).toBe(7.5);
  });

  it('bạc: kg, gram sang lượng (không có chỉ)', () => {
    expect(CAU_HINH_BAC.dsDonVi.map((item) => item.nhan)).toEqual(['lượng', 'kg', 'gram']);
    expect(sangDonViGoc(1, heSo(CAU_HINH_BAC, 'kg'))).toBe(26.6667);
    expect(sangDonViGoc(75, heSo(CAU_HINH_BAC, 'gram'))).toBe(2);
    expect(tuDonViGoc(LUONG_MOI_KG * 2, heSo(CAU_HINH_BAC, 'kg'))).toBe(2);
  });
});

describe('định dạng', () => {
  it('số thập phân kiểu Việt', () => {
    expect(formatSoThapPhan(12.5)).toBe('12,5');
    expect(formatSoThapPhan(3)).toBe('3');
    expect(formatSoThapPhan(1234567.891)).toBe('1.234.567,89');
    expect(formatSoThapPhan(-2.04, 1)).toBe('-2');
  });

  it('số lượng theo đơn vị gốc, kèm đơn vị phụ khi đủ lớn', () => {
    expect(formatSoLuong(2.5, CAU_HINH_VANG)).toBe('2,5 chỉ');
    expect(formatSoLuong(25, CAU_HINH_VANG)).toBe('25 chỉ (2,5 lượng)');
    expect(formatSoLuong(5, CAU_HINH_BAC)).toBe('5 lượng');
    expect(formatSoLuong(30, CAU_HINH_BAC)).toBe('30 lượng (1,13 kg)');
  });

  it('gõ số lượng: 1 dấu phẩy, bỏ ký tự lạ, tối đa 4 số lẻ', () => {
    expect(formatSoLuongKhiGo('1.5')).toBe('1,5');
    expect(formatSoLuongKhiGo('1,2,3')).toBe('1,23');
    expect(formatSoLuongKhiGo(',5')).toBe('0,5');
    expect(formatSoLuongKhiGo('007')).toBe('7');
    expect(formatSoLuongKhiGo('0,123456')).toBe('0,1234');
    expect(soLuongSangSo('1,25')).toBe(1.25);
    expect(soLuongSangSo('')).toBe(0);
  });

  it('% lãi', () => {
    expect(formatPhanTramLai(3.24)).toBe('+3,2%');
    expect(formatPhanTramLai(-1.5)).toBe('-1,5%');
    expect(formatPhanTramLai(0)).toBe('0%');
  });
});

describe('chuyenGiaPnj', () => {
  it('lấy loại vàng của app, nhân nghìn đồng, đọc giờ niêm yết', () => {
    const ds = chuyenGiaPnj({
      updateDate: '11/12/2026 09:05:52',
      data: [
        { masp: 'SJC', tensp: 'Vàng miếng SJC 999.9', giamua: 13130, giaban: 13530 },
        { masp: 'N24K', tensp: 'Nhẫn Trơn PNJ 999.9', giamua: 12600, giaban: 13100 },
        { masp: 'RAW_9999', tensp: 'Nguyên liệu', giamua: 11900, giaban: null },
        { masp: '75', tensp: 'Vàng 750 (18K)', giamua: 0, giaban: 9750 },
      ],
    });
    expect(ds.map((item) => item.maSanPham)).toEqual([SJC, NHAN]);
    expect(ds[0]).toMatchObject({ giaMuaVao: 13130000, giaBanRa: 13530000 });
    expect(ds[0].niemYetLuc).not.toBeNull();
  });

  it('không có updateDate / sai định dạng => niemYetLuc null', () => {
    const ds = chuyenGiaPnj({ updateDate: 'abc', data: [{ masp: 'SJC', tensp: '', giamua: 1 }] });
    expect(ds[0].niemYetLuc).toBeNull();
    expect(ds[0].giaBanRa).toBeNull();
  });
});

describe('tinhNamGiu: giá vốn bình quân gia quyền', () => {
  it('mua nhiều lần + phí, bán 1 phần: vốn giảm theo giá vốn bình quân', () => {
    const [sjc] = tinhNamGiu([
      gd(SJC, MUA, 2, 13_000_000, '2026-01-10', 100_000),
      gd(SJC, MUA, 3, 13_500_000, '2026-03-01'),
      gd(SJC, BAN, 1, 14_000_000, '2026-06-01', 50_000),
    ]);
    // Vốn 5 chỉ = 26.1tr + 40.5tr = 66.6tr => bình quân 13.32tr/chỉ
    expect(sjc.soLuong).toBe(4);
    expect(sjc.tongVon).toBeCloseTo(53_280_000);
    expect(sjc.giaVonBinhQuan).toBeCloseTo(13_320_000);
    // Bán 1 chỉ: 14tr - 50k - 13.32tr
    expect(sjc.laiDaChot).toBeCloseTo(630_000);
    expect(sjc.soGiaoDich).toBe(3);
    expect(sjc.soLanMua).toBe(2);
  });

  it('tính theo ngày, không theo thứ tự nhập; tách theo loại vàng', () => {
    const ds = tinhNamGiu([
      gd(SJC, BAN, 1, 14_000_000, '2026-05-01'),
      gd(NHAN, MUA, 1, 12_000_000, '2026-01-01'),
      gd(SJC, MUA, 2, 13_000_000, '2026-01-01'),
    ]);
    const sjc = ds.find((item) => item.maSanPham === SJC)!;
    expect(sjc.soLuong).toBe(1);
    expect(sjc.laiDaChot).toBeCloseTo(1_000_000);
    expect(ds.find((item) => item.maSanPham === NHAN)!.soLuong).toBe(1);
  });

  it('bán hết => vốn 0; bán vượt không làm âm số lượng', () => {
    const [sjc] = tinhNamGiu([
      gd(SJC, MUA, 1, 13_000_000, '2026-01-01'),
      gd(SJC, BAN, 2, 14_000_000, '2026-02-01'),
    ]);
    expect(sjc).toMatchObject({ soLuong: 0, tongVon: 0, giaVonBinhQuan: 0 });
  });

  it('số lẻ (gram) không sai số tích luỹ', () => {
    const [sjc] = tinhNamGiu([
      gd(SJC, MUA, 0.1, 13_000_000, '2026-01-01'),
      gd(SJC, MUA, 0.2, 13_000_000, '2026-01-02'),
      gd(SJC, BAN, 0.3, 13_000_000, '2026-01-03'),
    ]);
    expect(sjc.soLuong).toBe(0);
  });
});

describe('soLuongBanVuot', () => {
  it('phát hiện bán trước ngày mua dù tổng vẫn đủ', () => {
    const ds = [gd(SJC, MUA, 2, 1, '2026-03-01'), gd(SJC, BAN, 1, 1, '2026-02-01')];
    expect(soLuongBanVuot(ds, SJC)).toBe(1);
    expect(soLuongBanVuot([gd(SJC, MUA, 2, 1, '2026-01-01'), ds[1]], SJC)).toBe(0);
    expect(soLuongBanVuot(ds, NHAN)).toBe(0);
  });
});

describe('định giá', () => {
  const [sjc, nhan] = tinhNamGiu([
    gd(SJC, MUA, 2, 13_000_000, '2026-01-01'),
    gd(NHAN, MUA, 1, 12_000_000, '2026-01-01'),
  ]);

  it('theo giá mua vào; chưa có giá => null', () => {
    expect(dinhGiaNamGiu(sjc, 13_650_000)).toEqual({
      giaTri: 27_300_000,
      laiTamTinh: 1_300_000,
      phanTram: 5,
    });
    expect(dinhGiaNamGiu(sjc, null).giaTri).toBeNull();
  });

  it('tổng danh mục: sản phẩm thiếu giá tính bằng vốn và đánh dấu', () => {
    const tong = tongDanhMuc([sjc, nhan], (ma) => (ma === SJC ? 12_350_000 : null));
    expect(tong.tongVon).toBe(38_000_000);
    expect(tong.giaTri).toBe(24_700_000 + 12_000_000);
    expect(tong.laiTamTinh).toBe(-1_300_000);
    expect(tong.thieuGia).toBe(true);
  });
});

describe('chuyenGiaPhuQuy', () => {
  const html = `<html><body>
<span id="last-update-time">10:56</span> <span id="last-update-date">11/12/2026</span>
<table class="table silver-price-table">
  <thead><tr><th>S&#x1EA2;N PH&#x1EA8;M</th></tr></thead>
  <tbody>
    <tr class="silver-price-group-row"><td colspan="4">B&#x1EA0;C TH&#x1AF;&#x1A0;NG HI&#x1EC6;U PH&#xDA; QU&#xDD;</td></tr>
    <tr>
      <td class="silver-product-name">B&#x1EA1;c mi&#x1EBF;ng Ph&#xFA; Qu&#xFD; 999 1 l&#x1B0;&#x1EE3;ng</td>
      <td class="silver-unit">VN&#x110;/L&#x1AF;&#x1EE2;NG</td>
      <td class="silver-buy-price">1,526,000</td>
      <td class="silver-sell-price">1,573,000</td>
    </tr>
    <tr>
      <td class="silver-product-name">B&#x1EA1;c th&#x1ECF;i Ph&#xFA; Qu&#xFD; 999 10 l&#x1B0;&#x1EE3;ng</td>
      <td class="silver-unit">VN&#x110;/L&#x1AF;&#x1EE2;NG</td>
      <td class="silver-buy-price">1,500,000</td>
      <td class="silver-sell-price">1,550,000</td>
    </tr>
    <tr>
      <td class="silver-product-name">&#x110;&#x1ED3;ng b&#x1EA1;c m&#x1EF9; ngh&#x1EC7; Ph&#xFA; Qu&#xFD;</td>
      <td class="silver-unit">VN&#x110;/KG</td>
      <td class="silver-buy-price">40,693,232</td>
      <td class="silver-sell-price">47,866,666</td>
    </tr>
    <tr class="silver-price-group-row"><td colspan="4">B&#x1EA0;C TH&#x1AF;&#x1A0;NG HI&#x1EC6;U KH&#xC1;C</td></tr>
    <tr>
      <td class="silver-product-name">B&#x1EA1;c 999</td>
      <td class="silver-unit">VN&#x110;/L&#x1AF;&#x1EE2;NG</td>
      <td class="silver-buy-price">1,281,790</td>
      <td class="silver-sell-price">_</td>
    </tr>
  </tbody>
</table></body></html>`;

  it('giải mã ký tự HTML', () => {
    expect(giaiMaHtml('B&#x1EA0;C &amp; V&#192;NG')).toBe('BẠC & VÀNG');
  });

  it('lấy dòng đầu mỗi loại, đổi giá kg ra lượng, "_" => không có giá bán', () => {
    const ds = chuyenGiaPhuQuy(html);
    expect(ds.map((item) => item.maSanPham)).toEqual([
      ELOAI_BAC.PHU_QUY_999,
      ELOAI_BAC.MY_NGHE_PHU_QUY,
      ELOAI_BAC.BAC_999_KHAC,
    ]);
    expect(ds[0]).toMatchObject({ giaMuaVao: 1_526_000, giaBanRa: 1_573_000 });
    // 40.693.232 đ/kg ÷ 26,667 lượng/kg
    expect(ds[1]).toMatchObject({ giaMuaVao: 1_525_996, giaBanRa: 1_795_000 });
    expect(ds[2]).toMatchObject({ giaMuaVao: 1_281_790, giaBanRa: null });
    expect(moment(ds[0].niemYetLuc).format('DD/MM/YYYY HH:mm')).toBe('11/12/2026 10:56');
  });

  it('không có bảng giá => rỗng', () => {
    expect(chuyenGiaPhuQuy('<html>Bảo trì</html>')).toEqual([]);
  });
});

describe('giá thế giới', () => {
  it('đọc giá gold-api.com (XAU, XAG), làm tròn 2 số lẻ', () => {
    expect(
      chuyenGiaTheGioi(
        { price: 3648.459961, updatedAt: '2026-12-11T03:17:24Z' },
        EMA_THE_GIOI.XAU_USD
      )
    ).toEqual({
      maSanPham: EMA_THE_GIOI.XAU_USD,
      giaMuaVao: 3648.46,
      giaBanRa: null,
      niemYetLuc: '2026-12-11T03:17:24.000Z',
    });
    expect(chuyenGiaTheGioi({ price: 42.6249 }, EMA_THE_GIOI.XAG_USD)).toMatchObject({
      maSanPham: EMA_THE_GIOI.XAG_USD,
      giaMuaVao: 42.62,
      niemYetLuc: null,
    });
    expect(chuyenGiaTheGioi({ price: 0 }, EMA_THE_GIOI.XAU_USD)).toBeNull();
  });

  it('đọc tỷ giá USD từ XML Vietcombank', () => {
    const xml = `<!--For reference only-->
<ExrateList>
  <DateTime>12/11/2026 10:10:58 AM</DateTime>
  <Exrate CurrencyCode="AUD" CurrencyName="AUSTRALIAN DOLLAR" Buy="16,501.59" Transfer="16,668.27" Sell="17,202.33" />
  <Exrate CurrencyCode="USD" CurrencyName="US DOLLAR           " Buy="25,830.00" Transfer="25,860.00" Sell="26,240.00" />
</ExrateList>`;
    const tyGia = chuyenTyGiaVietcombank(xml);
    expect(tyGia).toMatchObject({
      maSanPham: EMA_THE_GIOI.USD_VND,
      giaMuaVao: 25830,
      giaBanRa: 26240,
    });
    // Tháng/ngày: 12/11 là 11 tháng 12
    expect(new Date(tyGia!.niemYetLuc!).getDate()).toBe(11);
    // App đặt locale vi (SA/CH) vẫn đọc được AM/PM
    moment.locale('vi');
    expect(chuyenTyGiaVietcombank(xml)!.niemYetLuc).toBe(tyGia!.niemYetLuc);
    moment.locale('en');
    expect(chuyenTyGiaVietcombank('<ExrateList></ExrateList>')).toBeNull();
  });

  it('quy đổi USD/oz sang đồng/chỉ (vàng), đồng/lượng (bạc)', () => {
    // 3648,46 × 26.240 ÷ 31,1034768 × 3,75
    expect(quyDoiGiaTheGioi(3648.46, 26240, CAU_HINH_VANG.gramMoiDonViGoc!)).toBe(11542390);
    // 42,62 × 26.240 ÷ 31,1034768 × 37,5
    expect(quyDoiGiaTheGioi(42.62, 26240, CAU_HINH_BAC.gramMoiDonViGoc!)).toBe(1348341);
    expect(formatUsd(3648.46)).toBe('3.648,46');
  });
});

describe('tiền số', () => {
  const BTC = 'bitcoin';

  it('định dạng giá, tiền USDT', () => {
    expect(formatGia(46893.5, ETIEN_TE.USDT)).toBe('46.893,5');
    expect(formatGia(1.23456, ETIEN_TE.USDT)).toBe('1,23');
    expect(formatGia(0.5, ETIEN_TE.USDT)).toBe('0,5');
    expect(formatGia(0.00001234, ETIEN_TE.USDT)).toBe('0,00001234');
    expect(formatGia(13130000)).toBe('13.130.000');
    expect(formatTien(1234.5, true, ETIEN_TE.USDT)).toBe('1.234,5 USDT');
    expect(formatTien(1234.5, false, ETIEN_TE.USDT)).toBe('•••••• USDT');
    expect(formatLaiLo(12.5, true, ETIEN_TE.USDT)).toBe('+12,5 USDT');
    expect(formatLaiLo(-0.001, true, ETIEN_TE.USDT)).toBe('0 USDT');
    expect(formatLaiLo(-500000)).toBe('-500.000đ');
  });

  it('số lượng, đơn giá theo ký hiệu coin', () => {
    expect(formatSoLuong(0.00125, CAU_HINH_TIEN_SO, BTC)).toBe('0,00125 BTC');
    expect(formatSoLuong(1500000, CAU_HINH_TIEN_SO, 'pepe')).toBe('1.500.000 pepe');
    expect(formatDonGia(46893.5, CAU_HINH_TIEN_SO, BTC)).toBe('46.893,5 USDT/BTC');
    expect(formatDonGia(46893.5, CAU_HINH_TIEN_SO, BTC, false)).toBe('•••••• USDT/BTC');
    expect(formatDonGia(13130000, CAU_HINH_VANG)).toBe('13.130.000đ/chỉ');
  });

  it('chuỗi nhập không ra dạng mũ, gõ tới 8 số lẻ', () => {
    expect(soSangChuoiNhap(0.0000001, 8)).toBe('0,0000001');
    expect(soSangChuoiNhap(2.5, 4)).toBe('2,5');
    expect(soSangChuoiNhap(3, 8)).toBe('3');
    expect(formatSoLuongKhiGo('0,123456789', 8)).toBe('0,12345678');
  });

  it('cộng dồn số lượng tới 8 số lẻ không sai số', () => {
    const [btc] = tinhNamGiu([
      gd(BTC, MUA, 0.00000001, 40_000, '2026-01-01'),
      gd(BTC, MUA, 0.00000002, 40_000, '2026-01-02'),
      gd(BTC, BAN, 0.00000001, 50_000, '2026-01-03'),
    ]);
    expect(btc.soLuong).toBe(0.00000002);
    expect(
      soLuongBanVuot([gd(BTC, MUA, 0.1, 1, '2026-01-01'), gd(BTC, BAN, 0.1, 1, '2026-01-02')], BTC)
    ).toBe(0);
  });

  it('đọc giá CoinGecko + tỷ giá USDT/VND', () => {
    const { dsGia, tyGiaUsdt } = chuyenGiaCoinGecko({
      bitcoin: {
        usd: 46893,
        vnd: 1223239928,
        usd_24h_change: -4.0372,
        last_updated_at: 1796963341,
      },
      pepe: { usd: 0.0000123456789, usd_24h_change: 2.5 },
      tether: { usd: 0.999375, vnd: 26070.4 },
      hong: { usd: 0 },
    });
    expect(dsGia.map((item) => item.maSanPham)).toEqual(['bitcoin', 'pepe', 'tether']);
    expect(dsGia[0]).toEqual({
      maSanPham: 'bitcoin',
      giaMuaVao: 46893,
      giaBanRa: null,
      niemYetLuc: new Date(1796963341 * 1000).toISOString(),
      phanTram24h: -4.04,
    });
    expect(dsGia[1].giaMuaVao).toBe(0.00001235);
    expect(dsGia[2].phanTram24h).toBeNull();
    expect(tyGiaUsdt).toMatchObject({ giaMuaVao: 26070 });
    expect(chuyenGiaCoinGecko({}).tyGiaUsdt).toBeNull();
  });

  it('kết quả tìm coin: ký hiệu viết hoa, giữ thứ tự, tối đa 20', () => {
    const ds = chuyenKetQuaTimCoin({
      coins: [
        { id: 'pepe', name: 'Pepe', symbol: 'pepe', market_cap_rank: 49 },
        { id: 'ape-and-pepe', name: 'Ape and Pepe', symbol: 'apepe', market_cap_rank: null },
      ],
    });
    expect(ds).toEqual([
      { ma: 'pepe', ten: 'Pepe', tenNgan: 'PEPE', hang: 49 },
      { ma: 'ape-and-pepe', ten: 'Ape and Pepe', tenNgan: 'APEPE', hang: null },
    ]);
    const nhieu = Array.from({ length: 30 }, (_, i) => ({
      id: `c${i}`,
      name: `C${i}`,
      symbol: `c${i}`,
      market_cap_rank: i,
    }));
    expect(chuyenKetQuaTimCoin({ coins: nhieu })).toHaveLength(20);
    expect(chuyenKetQuaTimCoin({})).toEqual([]);
  });

  it('từ khoá tìm coin bỏ dấu tiếng Việt (Telex)', () => {
    expect(chuanHoaTuKhoaCoin(' pêp ')).toBe('pep');
    expect(chuanHoaTuKhoaCoin('Đồng  coin')).toBe('Dong coin');
  });

  it('bảng giá thị trường: ký hiệu viết hoa, làm tròn giá, giá lỗi => null', () => {
    const ds = chuyenThiTruongCoin([
      {
        id: 'bitcoin',
        name: 'Bitcoin',
        symbol: 'btc',
        current_price: 98123.456,
        price_change_percentage_24h: -1.23456,
        market_cap_rank: 1,
      },
      {
        id: 'pepe',
        name: 'Pepe',
        symbol: 'pepe',
        current_price: 0.0000123456789,
        price_change_percentage_24h: null,
        market_cap_rank: 49,
      },
      {
        id: 'chet',
        name: 'Chết',
        symbol: 'die',
        current_price: null,
        price_change_percentage_24h: -0.03,
        market_cap_rank: null,
      },
    ]);
    expect(ds).toEqual([
      {
        ma: 'bitcoin',
        ten: 'Bitcoin',
        tenNgan: 'BTC',
        hang: 1,
        gia: 98123.456,
        phanTram24h: -1.2,
      },
      { ma: 'pepe', ten: 'Pepe', tenNgan: 'PEPE', hang: 49, gia: 0.00001235, phanTram24h: null },
      { ma: 'chet', ten: 'Chết', tenNgan: 'DIE', hang: null, gia: null, phanTram24h: 0 },
    ]);
    expect(chuyenThiTruongCoin(null as never)).toEqual([]);
  });
});

describe('thứ tự danh mục', () => {
  it('giữ thứ tự đã lưu, bỏ loại lạ / trùng, nối loại còn thiếu', () => {
    expect(chuanHoaThuTu(['tien_so', 'vang'])).toEqual(['tien_so', 'vang', 'bac']);
    expect(chuanHoaThuTu(['bac', 'xyz', 'bac', 'vang', 'tien_so'])).toEqual([
      'bac',
      'vang',
      'tien_so',
    ]);
    expect(chuanHoaThuTu(null)).toEqual(['vang', 'bac', 'tien_so']);
  });

  it('lamSachMoTa: bỏ thẻ HTML, giải mã ký tự, gộp dòng trống', () => {
    expect(
      lamSachMoTa('Pepe <a href="https://x">token</a> &amp; meme\r\n\r\n\r\nCo&#39;n <br/>Hết')
    ).toBe("Pepe token & meme\n\nCo'n\nHết");
    expect(lamSachMoTa(null)).toBe('');
  });

  it('chuyenChiTietCoin: giá USDT, % làm tròn, mô tả ưu tiên tiếng Việt, liên kết hợp lệ', () => {
    const coin = chuyenChiTietCoin({
      id: 'pepe',
      symbol: 'pepe',
      name: 'Pepe',
      categories: ['Meme', null, ' '],
      description: { en: '<b>English</b>', vi: '' },
      links: {
        homepage: ['', 'https://www.pepe.vip/'],
        whitepaper: '',
        blockchain_site: [' https://etherscan.io/token/0x1 '],
      },
      image: { large: 'https://img/large.png' },
      market_cap_rank: 49,
      market_data: {
        current_price: { usd: 0.0000036512345, vnd: 0.095316 },
        ath: { usd: 0.00002803 },
        ath_change_percentage: { usd: -86.96338 },
        ath_date: { usd: '2024-12-09T08:30:35.000Z' },
        market_cap: { usd: 1537666888 },
        price_change_percentage_24h: 0.79799,
        price_change_percentage_7d: 31.12084,
        circulating_supply: 420690000000000,
        max_supply: null,
      },
    });
    expect(coin.tenNgan).toBe('PEPE');
    expect(coin.gia).toBe(0.00000365);
    expect(coin.giaVnd).toBe(0.095316);
    expect(coin.phanTram).toEqual({ ngay: 0.8, tuan: 31.12, thang: null, nam: null });
    expect(coin.dinh).toEqual({
      gia: 0.00002803,
      phanTramSoVoiHienTai: -86.96,
      ngay: '2024-12-09T08:30:35.000Z',
    });
    expect(coin.day).toBeNull();
    expect(coin.cungToiDa).toBeNull();
    expect(coin.dsDanhMuc).toEqual(['Meme']);
    expect(coin.moTa).toBe('English');
    expect(coin.moTaTiengViet).toBe(false);
    expect(coin.website).toBe('https://www.pepe.vip/');
    expect(coin.whitepaper).toBeNull();
    expect(coin.explorer).toBe('https://etherscan.io/token/0x1');
    expect(coin.logo).toBe('https://img/large.png');
  });

  it('chuyenBieuDoGia: bỏ điểm lỗi, xếp theo thời gian', () => {
    expect(
      chuyenBieuDoGia({
        prices: [
          [2000, 11],
          [1000, 10],
          [3000, 0],
          [4000, NaN],
        ],
      })
    ).toEqual([
      { luc: 1000, gia: 10 },
      { luc: 2000, gia: 11 },
    ]);
    expect(chuyenBieuDoGia({})).toEqual([]);
  });

  it('formatSoRutGon: số lớn kèm đơn vị tiếng Việt', () => {
    expect(formatSoRutGon(1537666888)).toBe('1,54 tỷ');
    expect(formatSoRutGon(236317315)).toBe('236 triệu');
    expect(formatSoRutGon(420690000000000)).toBe('421 nghìn tỷ');
    expect(formatSoRutGon(12500)).toBe('12,5 nghìn');
    expect(formatSoRutGon(999.456)).toBe('999,46');
  });

  it('chuyenNenGia: xếp theo thời gian, độ dài nến theo khoảng cách nhỏ nhất, bỏ nến lỗi', () => {
    const H = 3600_000;
    const ds = chuyenNenGia([
      [8 * H, 10, 12, 9, 11],
      [4 * H, 9, 10, 8, 10],
      [12 * H, 11, 13, 10, NaN],
    ]);
    expect(ds).toEqual([
      { batDau: 0, ketThuc: 4 * H, mo: 9, cao: 10, thap: 8, dong: 10 },
      { batDau: 4 * H, ketThuc: 8 * H, mo: 10, cao: 12, thap: 9, dong: 11 },
    ]);
  });

  it('timNenTheoLuc: nến chứa mốc, sau nến cuối dựng nến tạm tính, trước nến đầu => null', () => {
    const dsNen = [
      { batDau: 0, ketThuc: 100, mo: 9, cao: 10, thap: 8, dong: 10 },
      { batDau: 100, ketThuc: 200, mo: 10, cao: 12, thap: 9, dong: 11 },
    ];
    const dsDiem = [
      { luc: 150, gia: 11.5 },
      { luc: 210, gia: 13 },
      { luc: 220, gia: 10.5 },
      { luc: 230, gia: 12 },
    ];
    expect(timNenTheoLuc(dsNen, dsDiem, 150)).toBe(dsNen[1]);
    expect(timNenTheoLuc(dsNen, dsDiem, 100)).toBe(dsNen[0]);
    expect(timNenTheoLuc(dsNen, dsDiem, 220)).toEqual({
      batDau: 200,
      ketThuc: 220,
      mo: 11,
      cao: 13,
      thap: 10.5,
      dong: 10.5,
      tamTinh: true,
    });
    expect(timNenTheoLuc(dsNen, dsDiem, 0)).toBeNull();
    expect(timNenTheoLuc([], dsDiem, 150)).toBeNull();
  });

  it('rutGonDiem: lấy đều, giữ điểm đầu và cuối', () => {
    const ds = Array.from({ length: 169 }, (_, i) => i);
    const kq = rutGonDiem(ds, 42);
    expect(kq).toHaveLength(42);
    expect(kq[0]).toBe(0);
    expect(kq[41]).toBe(168);
    expect(rutGonDiem([1, 2, 3], 42)).toEqual([1, 2, 3]);
  });

  it('chuyenGiaCoinTheoDoi: theo mã, % làm tròn, bỏ giá lỗi trong sparkline', () => {
    const kq = chuyenGiaCoinTheoDoi([
      {
        id: 'pepe',
        image: 'https://img/pepe.png',
        current_price: 0.0000036412345,
        market_cap_rank: 49,
        price_change_percentage_24h_in_currency: 1.81888,
        price_change_percentage_7d_in_currency: 31.2442,
        sparkline_in_7d: { price: [0.0000035, NaN, 0, 0.0000036] },
      },
      { id: 'coin-moi', current_price: null, market_cap_rank: null },
    ]);
    expect(kq.pepe).toEqual({
      ma: 'pepe',
      logo: 'https://img/pepe.png',
      gia: 0.00000364,
      hang: 49,
      phanTram24h: 1.82,
      phanTram7d: 31.24,
      dsGia7d: [0.0000035, 0.0000036],
    });
    expect(kq['coin-moi']).toEqual({
      ma: 'coin-moi',
      logo: null,
      gia: null,
      hang: null,
      phanTram24h: null,
      phanTram7d: null,
      dsGia7d: [],
    });
    expect(chuyenGiaCoinTheoDoi(null as never)).toEqual({});
  });
});
