import moment from 'moment';
import 'moment/locale/vi';
import {
  EDON_VI_VANG,
  ELOAI_GIAO_DICH,
  ELOAI_VANG,
  EMA_THE_GIOI,
} from 'src/features/Investment/services/Gold.enum';
import {
  chuyenGiaPnj,
  chuyenGiaVangTheGioi,
  chuyenTyGiaVietcombank,
  dinhGiaNamGiu,
  formatPhanTramLai,
  formatSoChi,
  formatSoLuongKhiGo,
  formatSoThapPhan,
  formatUsd,
  quyDoiGiaTheGioi,
  sangChi,
  soLuongBanVuot,
  soLuongSangSo,
  tinhNamGiu,
  tongDanhMuc,
  tuChi,
} from 'src/features/Investment/utils/gold';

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

describe('quy đổi đơn vị', () => {
  it('lượng, gram sang chỉ và ngược lại', () => {
    expect(sangChi(1, EDON_VI_VANG.LUONG)).toBe(10);
    expect(sangChi(7.5, EDON_VI_VANG.GRAM)).toBe(2);
    expect(sangChi(1, EDON_VI_VANG.GRAM)).toBe(0.2667);
    expect(tuChi(25, EDON_VI_VANG.LUONG)).toBe(2.5);
    expect(tuChi(2, EDON_VI_VANG.GRAM)).toBe(7.5);
  });
});

describe('định dạng', () => {
  it('số thập phân kiểu Việt', () => {
    expect(formatSoThapPhan(12.5)).toBe('12,5');
    expect(formatSoThapPhan(3)).toBe('3');
    expect(formatSoThapPhan(1234567.891)).toBe('1.234.567,89');
    expect(formatSoThapPhan(-2.04, 1)).toBe('-2');
  });

  it('số chỉ, kèm lượng từ 10 chỉ', () => {
    expect(formatSoChi(2.5)).toBe('2,5 chỉ');
    expect(formatSoChi(25)).toBe('25 chỉ (2,5 lượng)');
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

describe('giá vàng thế giới', () => {
  it('đọc giá gold-api.com, làm tròn 2 số lẻ', () => {
    expect(chuyenGiaVangTheGioi({ price: 3648.459961, updatedAt: '2026-12-11T03:17:24Z' })).toEqual(
      {
        maSanPham: EMA_THE_GIOI.XAU_USD,
        giaMuaVao: 3648.46,
        giaBanRa: null,
        niemYetLuc: '2026-12-11T03:17:24.000Z',
      }
    );
    expect(chuyenGiaVangTheGioi({ price: 0 })).toBeNull();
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

  it('quy đổi USD/oz sang đồng/chỉ', () => {
    // 3648,46 × 26.240 ÷ 31,1034768 × 3,75
    expect(quyDoiGiaTheGioi(3648.46, 26240)).toBe(11542390);
    expect(formatUsd(3648.46)).toBe('3.648,46');
  });
});
