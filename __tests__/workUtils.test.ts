import { ELOAI_LUONG } from '../src/features/Work/services/Work.enum';
import type { IMucLuong, INoiLamViec } from '../src/features/Work/services/Work.type';
import {
  formatLuong,
  formatPhanTram,
  formatSoThang,
  formatTienKhiGo,
  phanTramSoVoiMucTruoc,
  tienSangSo,
  tomTatLuong,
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

const luong = (
  id: number,
  noiLamViecId: number,
  tuThang: string,
  soTien: number,
  loai = ELOAI_LUONG.GROSS
): IMucLuong => ({ id, noiLamViecId, tuThang, soTien, loai, ghiChu: null, taoLuc: '' });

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

  it('formatTienKhiGo / tienSangSo / formatLuong', () => {
    expect(formatTienKhiGo('0025000000')).toBe('25.000.000');
    expect(formatTienKhiGo('25.000.0001')).toBe('250.000.001');
    expect(formatTienKhiGo('')).toBe('');
    expect(tienSangSo('25.000.000')).toBe(25000000);
    expect(tienSangSo('')).toBe(0);
    expect(formatLuong(25000000, true)).toBe('25.000.000đ');
    expect(formatLuong(25000000, false)).toBe('••••••đ');
    expect(formatPhanTram(25)).toBe('+25%');
    expect(formatPhanTram(-5)).toBe('-5%');
  });

  it('phanTramSoVoiMucTruoc chỉ so với mức trước cùng loại', () => {
    const ds = [
      luong(4, 1, '2024-06', 30000000),
      luong(3, 1, '2024-01', 22000000, ELOAI_LUONG.NET),
      luong(2, 1, '2023-06', 24000000),
      luong(1, 1, '2023-01', 20000000),
    ];
    const kq = phanTramSoVoiMucTruoc(ds);
    expect(kq.get(4)).toBe(25); // 24tr => 30tr (bỏ qua mức net)
    expect(kq.has(3)).toBe(false); // net đầu tiên
    expect(kq.get(2)).toBe(20);
    expect(kq.has(1)).toBe(false);
  });

  it('tomTatLuong: lương vị trí đang làm + % so với mức đầu tiên cùng loại', () => {
    const dsViTri = [viTri(2, 'ABC', '2023-01', null), viTri(1, 'XYZ', '2020-01', '2022-12')];
    const dsLuong = [
      luong(3, 2, '2024-01', 30000000),
      luong(2, 2, '2023-01', 25000000),
      luong(1, 1, '2020-01', 15000000),
    ];
    expect(tomTatLuong(dsViTri, dsLuong)).toEqual({ hienTai: dsLuong[0], phanTramTang: 100 });
    // Đã nghỉ hết => không có lương hiện tại
    expect(tomTatLuong([viTri(1, 'XYZ', '2020-01', '2022-12')], dsLuong)).toEqual({
      hienTai: null,
      phanTramTang: null,
    });
    // Chỉ có 1 mức => không có %
    expect(tomTatLuong(dsViTri, [dsLuong[0]]).phanTramTang).toBeNull();
  });
});
