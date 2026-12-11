import { ELY_DO_BO_QUA, ENGUON_NHAP } from 'src/features/Investment/services/Import.enum';
import { ELOAI_GIAO_DICH } from 'src/features/Investment/services/Investment.enum';
import { boTienToSoLuong, muiGioFile } from 'src/features/Investment/utils/importBinance';
import {
  chonCoinKhop,
  coTheTrungTay,
  docFileSan,
  dsBanVuot,
  gopLenh,
  khopCoinCoSan,
  LoiNhapFile,
} from 'src/features/Investment/utils/importSan';
import { CAU_HINH_TIEN_SO } from 'src/features/Investment/services/Crypto.enum';
import { docCsv } from 'src/utils/csv';

const { MUA, BAN } = ELOAI_GIAO_DICH;

// Cùng định dạng file "Lịch sử lệnh Spot" Binance bản tiếng Việt (số liệu, mã lệnh giả)
const FILE_VI = [
  '﻿Thời gian,Số đơn hàng,Cặp giao dịch,Loại¹,Bên,Giá lệnh,Số lượng đặt lệnh,Thời gian,Đã thực hiện²,Giá trung bình,Tổng khối lượng giao dịch³,Trạng thái',
  '2026-12-05 20:08:40,1001,BTCUSDT,Market,BUY,0,0.005BTC,2026-12-05 20:08:40,0.005BTC,40000,200USDT,FILLED',
  '2026-12-05 07:14:34,1002,BTCUSDT,Market,BUY,0,0.01BTC,2026-12-05 07:14:34,0.01BTC,50000,500USDT,FILLED',
  '2026-12-05 01:11:51,1003,BTCUSDT,Limit,BUY,48000,0.00625BTC,2026-12-05 01:37:12,0BTC,0,0USDT,CANCELED',
  '2026-12-04 23:11:51,1004,BTCUSDT,Limit,BUY,51000,0.004BTC,2026-12-04 23:23:35,0.004BTC,51000,204USDT,FILLED',
  '2026-12-04 23:30:00,1005,BTCUSDT,Limit,SELL,60000,0.002BTC,2026-12-05 00:10:00,0.001BTC,60000,60USDT,CANCELED',
  '2026-12-02 19:17:05,1006,MEMEUSDT,Limit,SELL,0.0015,351759MEME,2026-12-02 19:17:05,0MEME,0,0USDT,NEW',
  '2026-12-02 19:20:00,1007,MEMEUSDT,Limit,SELL,0.0015,1000MEME,2026-12-02 19:30:00,500MEME,0.0015,0.75USDT,PARTIALLY_FILLED',
  '2026-11-28 22:00:37,1008,1000CATUSDT,Market,BUY,0,77519.31000CAT,2026-11-28 22:00:37,77519.31000CAT,0.00129,99.999897USDT,FILLED',
  '2026-11-28 22:00:59,1009,BROCCOLI714USDT,Market,BUY,0,7462BROCCOLI714,2026-11-28 22:00:59,7462BROCCOLI714,0.0134,99.9908USDT,FILLED',
  '2026-11-28 21:00:00,1010,ETHBTC,Market,BUY,0,0.5ETH,2026-11-28 21:00:00,0.5ETH,0.035,0.0175BTC,FILLED',
  '2026-11-28 20:00:00,1011,SOLFDUSD,Market,BUY,0,2SOL,2026-11-28 20:00:00,2SOL,150,300FDUSD,FILLED',
].join('\r\n');

const TEN_FILE_VI = 'Binance-Lịch-sử-lệnh-Spot-202612110819(UTC+7)-part1-of1.csv';

describe('docCsv', () => {
  it('ngoặc kép, "" trong ngoặc, xuống dòng trong ô, CRLF, bỏ BOM và dòng trống', () => {
    expect(docCsv('﻿a,b\r\n"x,y","nói ""chào"""\r\n\r\n"1\n2",\n')).toEqual([
      ['a', 'b'],
      ['x,y', 'nói "chào"'],
      ['1\n2', ''],
    ]);
  });
});

describe('muiGioFile / boTienToSoLuong', () => {
  it('múi giờ theo tên file, tiêu đề, mặc định giờ Việt Nam', () => {
    expect(muiGioFile(TEN_FILE_VI, ['Thời gian'])).toBe(7);
    expect(muiGioFile('a(UTC-5:30).csv', [])).toBe(-5.5);
    expect(muiGioFile('a.csv', ['Date(UTC)', 'Pair'])).toBe(0);
    expect(muiGioFile('a.csv', ['Thời gian'])).toBe(7);
  });

  it('tiền tố số lượng 1000 / 1M, không nhầm 1INCH', () => {
    expect(boTienToSoLuong('1000CAT')).toEqual({ kyHieu: 'CAT', heSo: 1000 });
    expect(boTienToSoLuong('1MBABYDOGE')).toEqual({ kyHieu: 'BABYDOGE', heSo: 1_000_000 });
    expect(boTienToSoLuong('1INCH')).toEqual({ kyHieu: '1INCH', heSo: 1 });
    expect(boTienToSoLuong('BTC')).toEqual({ kyHieu: 'BTC', heSo: 1 });
  });
});

describe('docFileSan: Lịch sử lệnh Spot Binance', () => {
  const ketQua = docFileSan(FILE_VI, TEN_FILE_VI, ENGUON_NHAP.BINANCE);

  it('chỉ lấy phần đã khớp của lệnh đã kết thúc, cặp USDT / FDUSD', () => {
    expect(ketQua.nguon).toBe('binance');
    expect(ketQua.dsLenh.map((item) => item.maNgoai)).toEqual([
      'binance:1001',
      'binance:1002',
      'binance:1004',
      'binance:1005',
      'binance:1008',
      'binance:1009',
      'binance:1011',
    ]);
    expect(ketQua.dsBoQua).toEqual([
      { lyDo: ELY_DO_BO_QUA.CHUA_KHOP, cap: 'BTCUSDT' },
      { lyDo: ELY_DO_BO_QUA.CHUA_KHOP, cap: 'MEMEUSDT' },
      { lyDo: ELY_DO_BO_QUA.DANG_MO, cap: 'MEMEUSDT' },
      { lyDo: ELY_DO_BO_QUA.KHONG_PHAI_USDT, cap: 'ETHBTC' },
    ]);
  });

  it('thời gian lấy cột khớp xong, số lượng bỏ hậu tố, quy tiền tố 1000', () => {
    const [btc, , , banHuyMotPhan, cat, broccoli, sol] = ketQua.dsLenh;
    expect(btc).toEqual({
      maNgoai: 'binance:1001',
      cap: 'BTCUSDT',
      kyHieu: 'BTC',
      loaiGiaoDich: MUA,
      soLuong: 0.005,
      tongTien: 200,
      luc: '2026-12-05 20:08:40',
      ngay: '2026-12-05',
    });
    // Lệnh bán bị huỷ sau khi khớp 1 phần: nhập phần đã khớp, ngày theo lúc cập nhật cuối
    expect(banHuyMotPhan).toMatchObject({ loaiGiaoDich: BAN, soLuong: 0.001, ngay: '2026-12-05' });
    expect(cat).toMatchObject({ kyHieu: 'CAT', soLuong: 77519300, tongTien: 99.999897 });
    expect(broccoli).toMatchObject({ kyHieu: 'BROCCOLI714', soLuong: 7462 });
    expect(sol).toMatchObject({ kyHieu: 'SOL', soLuong: 2, tongTien: 300 });
  });

  it('file tiếng Anh giờ UTC => đổi sang giờ Việt Nam', () => {
    const fileEn = [
      'Date(UTC),OrderNo,Pair,Type,Side,Order Price,Order Amount,Time,Executed,Average Price,Trading total,Status',
      '2026-12-05 18:30:00,2001,ETHUSDT,Limit,SELL,3000,1ETH,2026-12-05 18:30:00,1ETH,3000,3000USDT,FILLED',
    ].join('\n');
    const [lenh] = docFileSan(fileEn, 'Order_History.csv', ENGUON_NHAP.BINANCE).dsLenh;
    expect(lenh).toMatchObject({
      luc: '2026-12-06 01:30:00',
      ngay: '2026-12-06',
      loaiGiaoDich: BAN,
    });
  });

  it('file không nhận ra / xlsx => LoiNhapFile', () => {
    expect(() => docFileSan('a,b\n1,2', 'x.csv', ENGUON_NHAP.BINANCE)).toThrow(LoiNhapFile);
    expect(() => docFileSan('PK\u0003\u0004...', 'x.xlsx', ENGUON_NHAP.BINANCE)).toThrow(/Excel/);
    expect(() => docFileSan('', 'x.csv', ENGUON_NHAP.BINANCE)).toThrow(LoiNhapFile);
  });
});

describe('gopLenh', () => {
  const { dsLenh } = docFileSan(FILE_VI, TEN_FILE_VI, ENGUON_NHAP.BINANCE);

  it('không gộp: mỗi lệnh 1 giao dịch, cũ trước', () => {
    const ds = gopLenh(dsLenh, false);
    expect(ds.length).toBe(7);
    expect(ds[0].key).toBe('binance:1011');
    expect(ds[ds.length - 1].key).toBe('binance:1001');
  });

  it('gộp cùng coin, cùng chiều, cùng ngày: cộng số lượng + tiền, đơn giá bình quân', () => {
    const ds = gopLenh(dsLenh, true);
    const btcMua = ds.filter((item) => item.kyHieu === 'BTC' && item.loaiGiaoDich === MUA);
    expect(btcMua.map((item) => [item.ngay, item.soLuong, item.tongTien])).toEqual([
      ['2026-12-04', 0.004, 204],
      ['2026-12-05', 0.015, 700],
    ]);
    const ngay5 = btcMua[1];
    expect(ngay5.dsMaNgoai).toEqual(['binance:1002', 'binance:1001']);
    expect(ngay5.key).toBe('binance:1002');
    expect(ngay5.donGia).toBeCloseTo(46666.6666667, 5);
    expect(ds.length).toBe(6);
  });
});

describe('khớp coin', () => {
  it('coin trong danh mục theo ký hiệu', () => {
    expect(khopCoinCoSan('BTC', CAU_HINH_TIEN_SO.dsSanPham)?.ma).toBe('bitcoin');
    expect(khopCoinCoSan('BROCCOLI714', CAU_HINH_TIEN_SO.dsSanPham)).toBeUndefined();
  });

  it('kết quả CoinGecko trùng ký hiệu, vốn hoá lớn nhất', () => {
    const dsTim = [
      { ma: 'cat-a', ten: 'Cat A', tenNgan: 'CAT', hang: null },
      { ma: 'cat-token', ten: 'Cat Token', tenNgan: 'CATT', hang: 5 },
      { ma: 'simon-s-cat', ten: "Simon's Cat", tenNgan: 'CAT', hang: 600 },
    ];
    expect(chonCoinKhop('CAT', dsTim)?.ma).toBe('simon-s-cat');
    expect(chonCoinKhop('DOG', dsTim)).toBeNull();
  });
});

describe('dsBanVuot / coTheTrungTay', () => {
  const hienCo = [
    { id: 1, maSanPham: 'bitcoin', loaiGiaoDich: MUA, soLuong: 0.01, ngay: '2026-12-01' },
    { id: 2, maSanPham: 'bitcoin', loaiGiaoDich: BAN, soLuong: 0.004, ngay: '2026-12-03' },
  ];
  const moi = (key: string, loaiGiaoDich: ELOAI_GIAO_DICH, soLuong: number, ngay: string) => ({
    key,
    maSanPham: 'bitcoin',
    loaiGiaoDich,
    soLuong,
    ngay,
    luc: `${ngay} 10:00:00`,
  });

  it('bán vượt số đang giữ (kể cả giao dịch đã có), lệnh vượt không trừ số dư', () => {
    const vuot = dsBanVuot(hienCo, [
      moi('a', BAN, 0.007, '2026-12-04'), // còn 0.006 => vượt
      moi('b', BAN, 0.006, '2026-12-05'), // vẫn còn 0.006 => hợp lệ
      moi('c', MUA, 0.002, '2026-12-06'),
      moi('d', BAN, 0.002, '2026-12-06'),
    ]);
    expect([...vuot]).toEqual(['a']);
  });

  it('bán trước khi có giao dịch mua => vượt', () => {
    expect([...dsBanVuot([], [moi('x', BAN, 1, '2026-01-01')])]).toEqual(['x']);
  });

  it('nghi trùng giao dịch nhập tay: cùng coin, chiều, ngày, số lượng lệch <= 0,5%', () => {
    expect(coTheTrungTay(moi('a', MUA, 0.01004, '2026-12-01'), hienCo)).toBe(true);
    expect(coTheTrungTay(moi('a', MUA, 0.011, '2026-12-01'), hienCo)).toBe(false);
    expect(coTheTrungTay(moi('a', BAN, 0.01, '2026-12-01'), hienCo)).toBe(false);
  });
});
