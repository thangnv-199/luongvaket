import {
  mucGiamTruMoiNguoi,
  soNguoiPhuThuocTaiThang,
  thangCuoiDuoiTuoi,
  trangThaiPhuThuoc,
} from 'src/features/Salary/utils/dependent';

const DS = [
  { tuThang: '2020-01', denThang: null }, // vợ/chồng, đang giảm trừ
  { tuThang: '2026-06', denThang: null }, // con sinh 06/2026
  { tuThang: '2018-03', denThang: '2025-12' }, // cha/mẹ, hết từ 2026
];

describe('trangThaiPhuThuoc', () => {
  it('tính cả tháng bắt đầu và tháng kết thúc', () => {
    expect(trangThaiPhuThuoc(DS[1], '2026-05')).toBe('chuaBatDau');
    expect(trangThaiPhuThuoc(DS[1], '2026-06')).toBe('dangGiamTru');
    expect(trangThaiPhuThuoc(DS[2], '2025-12')).toBe('dangGiamTru');
    expect(trangThaiPhuThuoc(DS[2], '2026-01')).toBe('daKetThuc');
  });
});

describe('soNguoiPhuThuocTaiThang', () => {
  it('đếm theo từng tháng: con sinh giữa năm, người hết giảm trừ', () => {
    expect(soNguoiPhuThuocTaiThang(DS, '2019-01')).toBe(1);
    expect(soNguoiPhuThuocTaiThang(DS, '2025-12')).toBe(2);
    expect(soNguoiPhuThuocTaiThang(DS, '2026-05')).toBe(1);
    expect(soNguoiPhuThuocTaiThang(DS, '2026-06')).toBe(2);
    expect(soNguoiPhuThuocTaiThang([], '2026-06')).toBe(0);
  });
});

describe('thangCuoiDuoiTuoi', () => {
  it('tháng trước tháng sinh nhật thứ 18', () => {
    expect(thangCuoiDuoiTuoi('2010-05-15', 18)).toBe('2028-04');
    expect(thangCuoiDuoiTuoi('2010-01-01', 18)).toBe('2027-12');
  });

  it('ngày không hợp lệ => null', () => {
    expect(thangCuoiDuoiTuoi('abc', 18)).toBeNull();
  });
});

describe('mucGiamTruMoiNguoi', () => {
  it('theo mức áp dụng của tháng', () => {
    expect(mucGiamTruMoiNguoi('2025-12')).toBe(4_400_000);
    expect(mucGiamTruMoiNguoi('2026-01')).toBe(6_200_000);
  });
});
