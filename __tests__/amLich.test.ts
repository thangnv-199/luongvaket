import { canChiNam, canChiNgay, duongSangAm, ngayLeAm } from '../src/utils/amLich';

const am = (y: number, m: number, d: number) => duongSangAm(new Date(y, m - 1, d));

describe('duongSangAm', () => {
  it('mùng 1 Tết các năm', () => {
    expect(am(2024, 2, 10)).toMatchObject({ ngay: 1, thang: 1, nam: 2024, nhuan: false });
    expect(am(2025, 1, 29)).toMatchObject({ ngay: 1, thang: 1, nam: 2025, nhuan: false });
    expect(am(2026, 2, 17)).toMatchObject({ ngay: 1, thang: 1, nam: 2026, nhuan: false });
  });

  it('ngày cuối năm âm thuộc năm âm trước', () => {
    expect(am(2026, 2, 16)).toMatchObject({ ngay: 29, thang: 12, nam: 2025 });
  });

  it('tháng nhuận (2025 nhuận tháng 6)', () => {
    expect(am(2025, 7, 25)).toMatchObject({ ngay: 1, thang: 6, nam: 2025, nhuan: true });
    expect(am(2025, 6, 25)).toMatchObject({ ngay: 1, thang: 6, nam: 2025, nhuan: false });
  });

  it('Trung thu 2025 = 6/10/2025', () => {
    expect(am(2025, 10, 6)).toMatchObject({ ngay: 15, thang: 8, nam: 2025 });
  });
});

describe('can chi', () => {
  it('năm', () => {
    expect(canChiNam(2024)).toBe('Giáp Thìn');
    expect(canChiNam(2025)).toBe('Ất Tỵ');
    expect(canChiNam(2026)).toBe('Bính Ngọ');
  });

  it('ngày: 1/1/2000 là Mậu Ngọ', () => {
    expect(canChiNgay(am(2000, 1, 1).jd)).toBe('Mậu Ngọ');
  });
});

describe('ngayLeAm', () => {
  it('Tết, rằm, mùng 1, ngày thường', () => {
    expect(ngayLeAm(am(2026, 2, 17))).toBe('Mùng 1 Tết');
    expect(ngayLeAm(am(2025, 10, 6))).toBe('Tết Trung Thu');
    expect(ngayLeAm(am(2025, 7, 25))).toBe('Mùng 1');
    expect(ngayLeAm({ ngay: 10, thang: 4, nam: 2026, nhuan: false, jd: 0 })).toBeNull();
  });
});
