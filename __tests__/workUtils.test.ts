import type { INoiLamViec } from '../src/features/Work/services/Work.type';
import {
  formatSoThang,
  formatThangKhiGo,
  nhomTheoCongTy,
  tomTatCongViec,
  tongSoThang,
} from '../src/features/Work/utils';

const viTri = (
  id: number,
  tenCongTy: string,
  batDau: string,
  ketThuc: string | null
): INoiLamViec => ({
  id,
  tenCongTy,
  chucDanh: 'Dev',
  hinhThuc: null,
  diaDiem: null,
  batDau,
  ketThuc,
  moTa: null,
  ghiChu: null,
  taoLuc: '',
  capNhatLuc: '',
});

describe('features/Work/utils', () => {
  it('formatThangKhiGo tự chèn "/"', () => {
    expect(formatThangKhiGo('0')).toBe('0');
    expect(formatThangKhiGo('032')).toBe('03/2');
    expect(formatThangKhiGo('03/20241')).toBe('03/2024');
  });

  it('formatSoThang', () => {
    expect(formatSoThang(0)).toBe('0 tháng');
    expect(formatSoThang(5)).toBe('5 tháng');
    expect(formatSoThang(12)).toBe('1 năm');
    expect(formatSoThang(30)).toBe('2 năm 6 tháng');
  });

  it('tongSoThang tính cả 2 đầu, không tính trùng khoảng song song', () => {
    expect(tongSoThang([{ batDau: '2022-03', ketThuc: '2022-08' }])).toBe(6);
    expect(
      tongSoThang([
        { batDau: '2020-01', ketThuc: '2020-12' },
        { batDau: '2020-06', ketThuc: '2021-03' }, // chồng 7 tháng
        { batDau: '2022-01', ketThuc: '2022-01' },
      ])
    ).toBe(16);
  });

  it('tongSoThang với nơi đang làm chỉ tính các tháng đã trọn', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-09T10:00:00'));
    expect(formatSoThang(tongSoThang([{ batDau: '2022-03', ketThuc: null }]))).toBe(
      '4 năm 9 tháng'
    );
    expect(tongSoThang([{ batDau: '2026-11', ketThuc: null }])).toBe(1);
    expect(tongSoThang([{ batDau: '2026-12', ketThuc: null }])).toBe(0);
    // Nghỉ 02/2022, vào chỗ mới 03/2022 tới nay: liền mạch
    expect(
      formatSoThang(
        tongSoThang([
          { batDau: '2020-03', ketThuc: '2022-02' },
          { batDau: '2022-03', ketThuc: null },
        ])
      )
    ).toBe('6 năm 9 tháng');
    jest.useRealTimers();
  });

  it('nhomTheoCongTy gộp vị trí liền nhau cùng công ty (không phân biệt hoa thường)', () => {
    const nhom = nhomTheoCongTy([
      viTri(4, 'ABC', '2023-01', '2023-12'),
      viTri(3, ' abc ', '2021-01', '2022-12'),
      viTri(2, 'XYZ', '2019-01', '2020-12'),
      viTri(1, 'ABC', '2018-01', '2018-12'),
    ]);
    expect(nhom.map((n) => [n.tenCongTy, n.viTri.length, n.soThang])).toEqual([
      ['ABC', 2, 36],
      ['XYZ', 1, 24],
      ['ABC', 1, 12],
    ]);
  });

  it('tomTatCongViec', () => {
    const tomTat = tomTatCongViec([
      viTri(3, 'ABC', '2021-01', '2022-12'),
      viTri(2, 'XYZ', '2019-01', '2020-12'),
      viTri(1, 'abc', '2018-01', '2018-12'),
    ]);
    expect(tomTat.tongSoThang).toBe(60);
    expect(tomTat.soCongTy).toBe(2);
    expect(tomTat.lauNhat).toEqual({ tenCongTy: 'ABC', soThang: 36 });
    expect(tomTat.hienTai).toEqual([]);
  });
});
