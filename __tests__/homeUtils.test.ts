import {
  bienDong24h,
  formatGioPhut,
  formatNgayDuong,
  loiChao,
  tenGoi,
  tongTaiSan,
} from '../src/features/Home/utils/home';
import { ELOAI_TAI_SAN, ETIEN_TE } from '../src/features/Investment/services/Investment.enum';

describe('lời chào', () => {
  it('theo giờ', () => {
    expect(loiChao(6)).toBe('Chào buổi sáng');
    expect(loiChao(12)).toBe('Chào buổi trưa');
    expect(loiChao(15)).toBe('Chào buổi chiều');
    expect(loiChao(22)).toBe('Chào buổi tối');
    expect(loiChao(3)).toBe('Chào buổi tối');
  });

  it('tên gọi = chữ cuối', () => {
    expect(tenGoi(' Nguyễn  Văn Thắng ')).toBe('Thắng');
    expect(tenGoi('')).toBeNull();
    expect(tenGoi(null)).toBeNull();
  });

  it('giờ phút', () => {
    expect(formatGioPhut(new Date(2026, 11, 12, 9, 5))).toBe('09:05');
  });

  it('ngày dương', () => {
    expect(formatNgayDuong(new Date(2026, 11, 12))).toBe('Thứ Bảy, 12/12/2026');
  });
});

describe('bienDong24h', () => {
  it('ưu tiên % 24h, không có thì giá lưu 24h trước', () => {
    expect(
      bienDong24h([
        // 110 / 1.1 = 100 => +10 x 2
        { soLuong: 2, giaHienTai: 110, phanTram24h: 10, giaTruoc: 50 },
        { soLuong: 1, giaHienTai: 90, phanTram24h: null, giaTruoc: 100 },
      ])
    ).toBeCloseTo(10);
  });

  it('không tính được => null', () => {
    expect(bienDong24h([{ soLuong: 1, giaHienTai: 90, phanTram24h: null, giaTruoc: null }])).toBe(
      null
    );
    expect(bienDong24h([{ soLuong: 1, giaHienTai: null, phanTram24h: 5, giaTruoc: 1 }])).toBe(null);
  });
});

describe('tongTaiSan', () => {
  const vang = {
    loai: ELOAI_TAI_SAN.VANG as const,
    tienTe: ETIEN_TE.VND,
    giaTri: 30_000_000,
    tongVon: 25_000_000,
    laiDaChot: 1_000_000,
    bienDong24h: 200_000,
  };
  const tienSo = {
    loai: ELOAI_TAI_SAN.TIEN_SO as const,
    tienTe: ETIEN_TE.USDT,
    giaTri: 400,
    tongVon: 500,
    laiDaChot: 0,
    bienDong24h: -10,
  };

  it('quy USDT ra đồng, phân bổ lớn trước', () => {
    const tong = tongTaiSan([tienSo, vang], 25_000);
    expect(tong.giaTri).toBe(40_000_000);
    expect(tong.tongVon).toBe(37_500_000);
    expect(tong.laiTamTinh).toBe(2_500_000);
    expect(tong.bienDong24h).toBe(-50_000);
    expect(tong.phanTram24h).toBeCloseTo((-50_000 / 40_050_000) * 100);
    expect(tong.phanBo.map((item) => item.loai)).toEqual([
      ELOAI_TAI_SAN.VANG,
      ELOAI_TAI_SAN.TIEN_SO,
    ]);
    expect(tong.phanBo[0].phanTram).toBeCloseTo(75);
    expect(tong.dsThieuTyGia).toEqual([]);
  });

  it('chưa có tỷ giá USDT => bỏ tiền số ra khỏi tổng', () => {
    const tong = tongTaiSan([vang, tienSo], null);
    expect(tong.giaTri).toBe(30_000_000);
    expect(tong.dsThieuTyGia).toEqual([ELOAI_TAI_SAN.TIEN_SO]);
  });

  it('không có biến động => null', () => {
    const tong = tongTaiSan([{ ...vang, bienDong24h: null }], null);
    expect(tong.bienDong24h).toBeNull();
    expect(tong.phanTram24h).toBeNull();
  });
});
