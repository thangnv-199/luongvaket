import { ECUOI_TUAN_LUONG, NGAY_CUOI_THANG } from '../src/features/Salary/services/Payday.enum';
import {
  chuanHoaNgayLuong,
  kyNhanLuong,
  ngayLuongCuaThang,
  nhanNgayLuong,
} from '../src/features/Salary/utils/payday';

const ngay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(
    2,
    '0'
  )}`;

describe('ngày nhận lương', () => {
  it('chuẩn hoá giá trị đã lưu', () => {
    expect(chuanHoaNgayLuong(undefined)).toEqual({ ngay: null, cuoiTuan: ECUOI_TUAN_LUONG.GIU });
    expect(chuanHoaNgayLuong({ ngay: 10, cuoiTuan: 'truoc' })).toEqual({
      ngay: 10,
      cuoiTuan: ECUOI_TUAN_LUONG.TRUOC,
    });
    expect(chuanHoaNgayLuong({ ngay: 32, cuoiTuan: 'la' })).toEqual({
      ngay: null,
      cuoiTuan: ECUOI_TUAN_LUONG.GIU,
    });
    expect(nhanNgayLuong(0)).toBe('Cuối tháng');
    expect(nhanNgayLuong(5)).toBe('Ngày 5');
    expect(nhanNgayLuong(null)).toBe('Chưa đặt');
  });

  it('ngày của tháng: tháng ngắn, cuối tháng, cuối tuần', () => {
    const giu = { ngay: 31, cuoiTuan: ECUOI_TUAN_LUONG.GIU };
    expect(ngay(ngayLuongCuaThang(giu, 2027, 1))).toBe('2027-02-28');
    expect(ngay(ngayLuongCuaThang({ ...giu, ngay: NGAY_CUOI_THANG }, 2028, 1))).toBe('2028-02-29');
    // 12/12/2026 là thứ Bảy, 13/12 Chủ nhật
    const t7 = { ngay: 12, cuoiTuan: ECUOI_TUAN_LUONG.TRUOC };
    expect(ngay(ngayLuongCuaThang(t7, 2026, 11))).toBe('2026-12-11');
    expect(ngay(ngayLuongCuaThang({ ...t7, ngay: 13 }, 2026, 11))).toBe('2026-12-11');
    const sau = { ngay: 12, cuoiTuan: ECUOI_TUAN_LUONG.SAU };
    expect(ngay(ngayLuongCuaThang(sau, 2026, 11))).toBe('2026-12-14');
    expect(ngay(ngayLuongCuaThang({ ...sau, ngay: 13 }, 2026, 11))).toBe('2026-12-14');
  });

  it('kỳ lương chứa hôm nay', () => {
    const homNay = new Date(2026, 11, 12, 21, 0); // thứ Bảy 12/12/2026
    expect(kyNhanLuong({ ngay: null, cuoiTuan: ECUOI_TUAN_LUONG.GIU }, homNay)).toBeNull();

    const ky = kyNhanLuong({ ngay: 15, cuoiTuan: ECUOI_TUAN_LUONG.GIU }, homNay)!;
    expect(ngay(ky.truoc)).toBe('2026-11-15');
    expect(ngay(ky.toi)).toBe('2026-12-15');
    expect(ky.conNgay).toBe(3);
    expect(ky.tienDo).toBeCloseTo(27 / 30);

    // Hôm nay đúng ngày nhận
    const homNayNhan = kyNhanLuong({ ngay: 12, cuoiTuan: ECUOI_TUAN_LUONG.GIU }, homNay)!;
    expect(homNayNhan.conNgay).toBe(0);
    expect(homNayNhan.tienDo).toBe(1);

    // Ngày 10 đã qua => tháng sau
    const thangSau = kyNhanLuong({ ngay: 10, cuoiTuan: ECUOI_TUAN_LUONG.GIU }, homNay)!;
    expect(ngay(thangSau.toi)).toBe('2027-01-10');
    expect(thangSau.conNgay).toBe(29);

    // Ngày 12 rơi thứ Bảy, nhận sớm => đã nhận hôm qua 11/12, lần tới 12/01/2027 (thứ Ba)
    const som = kyNhanLuong({ ngay: 12, cuoiTuan: ECUOI_TUAN_LUONG.TRUOC }, homNay)!;
    expect(ngay(som.truoc)).toBe('2026-12-11');
    expect(ngay(som.toi)).toBe('2027-01-12');
  });
});
