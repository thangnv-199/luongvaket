import { ETHE_TRANG_CHU } from '../src/features/Home/services/Home.enum';
import {
  formatGioPhut,
  formatNgayDuong,
  loiChao,
  tenGoi,
  chuanHoaCauHinhTrangChu,
  buoiTrongNgay,
  chuCaiAvatar,
  formatThuNgayThang,
  loiDemNguocLuong,
} from '../src/features/Home/utils/home';

describe('lời chào', () => {
  it('theo giờ', () => {
    expect(loiChao(6)).toBe('Chào buổi sáng');
    expect(loiChao(12)).toBe('Chào buổi trưa');
    expect(loiChao(15)).toBe('Chào buổi chiều');
    expect(loiChao(22)).toBe('Chào buổi tối');
    expect(loiChao(3)).toBe('Chào buổi tối');
  });

  it('đếm ngược ngày nhận lương', () => {
    expect(loiDemNguocLuong(0)).toBe('Hôm nay là ngày nhận lương 🎉');
    expect(loiDemNguocLuong(1)).toBe('Ngày mai nhận lương');
    expect(loiDemNguocLuong(5)).toBe('Còn 5 ngày nữa nhận lương');
    expect(formatThuNgayThang(new Date(2026, 11, 15))).toBe('Thứ Ba, 15/12');
  });

  it('buổi + chữ cái avatar', () => {
    expect(buoiTrongNgay(5)).toBe('sang');
    expect(buoiTrongNgay(11)).toBe('trua');
    expect(buoiTrongNgay(17)).toBe('chieu');
    expect(buoiTrongNgay(4)).toBe('toi');
    expect(chuCaiAvatar('Nguyễn Văn đức')).toBe('Đ');
    expect(chuCaiAvatar('  ')).toBeNull();
    expect(chuCaiAvatar(null)).toBeNull();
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

describe('bố cục trang chủ', () => {
  const { DAU_TU, THU_NHAP, SU_NGHIEP, HOAT_DONG, VIEC_CAN_CHU_Y } = ETHE_TRANG_CHU;

  it('chưa lưu / sai kiểu => mặc định hiện hết', () => {
    const macDinh = { thuTu: [DAU_TU, THU_NHAP, SU_NGHIEP, HOAT_DONG, VIEC_CAN_CHU_Y], an: [] };
    expect(chuanHoaCauHinhTrangChu(undefined)).toEqual(macDinh);
    expect(chuanHoaCauHinhTrangChu('abc')).toEqual(macDinh);
    expect(chuanHoaCauHinhTrangChu({ thuTu: 1, an: null })).toEqual(macDinh);
  });

  it('giữ thứ tự đã lưu, bỏ thẻ lạ / trùng, thẻ mới nối cuối', () => {
    expect(
      chuanHoaCauHinhTrangChu({
        thuTu: [SU_NGHIEP, 'la', DAU_TU, SU_NGHIEP],
        an: [VIEC_CAN_CHU_Y, 'la', DAU_TU, DAU_TU],
      })
    ).toEqual({
      thuTu: [SU_NGHIEP, DAU_TU, THU_NHAP, HOAT_DONG, VIEC_CAN_CHU_Y],
      an: [DAU_TU, VIEC_CAN_CHU_Y],
    });
  });
});
