import {
  bienDong24h,
  formatGioPhut,
  formatNgayDuong,
  loiChao,
  tenGoi,
  phanTramBienDong,
} from '../src/features/Home/utils/home';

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

describe('phanTramBienDong', () => {
  it('so với giá trị 24h trước', () => {
    // Bây giờ 110, tăng 10 => trước 100 => +10%
    expect(phanTramBienDong(10, 110)).toBeCloseTo(10);
    expect(phanTramBienDong(-5, 95)).toBeCloseTo(-5);
  });

  it('không có biến động / giá trị trước <= 0 => null', () => {
    expect(phanTramBienDong(null, 100)).toBeNull();
    expect(phanTramBienDong(100, 100)).toBeNull();
  });
});
