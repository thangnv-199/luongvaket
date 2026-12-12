import {
  useGetDanhSachMocTuThem,
  useGetDanhSachMucLuong,
  useGetDanhSachNoiLamViec,
  useGetDanhSachThuNhapKhac,
} from 'src/features/Salary/services';
import { taoHoatDongGanDay } from '../utils/hoatDong';
import type useTaiSanDauTu from './useTaiSanDauTu';

/**
 * @hook
 * @description Hoạt động gần đây cho Trang chủ: giao dịch của các danh mục có giao dịch (lấy từ
 * useTaiSanDauTu) + nơi làm việc, mức lương, thu nhập ngoài lương, mốc tự thêm (SQLite), mới thêm
 * trước, tối đa 5. Tính lại mỗi lần render (vài trăm dòng, không đáng memo theo số danh mục đổi)
 */
const useHoatDongGanDay = (taiSan: ReturnType<typeof useTaiSanDauTu>) => {
  const { data: dsNoiLamViec } = useGetDanhSachNoiLamViec();
  const { data: dsLuong } = useGetDanhSachMucLuong();
  const { data: dsThuNhapKhac } = useGetDanhSachThuNhapKhac();
  const { data: dsMocTuThem } = useGetDanhSachMocTuThem();

  return taoHoatDongGanDay({
    dsGiaoDich: taiSan.dsCoGiaoDich.map((loai) => ({
      cauHinh: taiSan.theoLoai[loai].cauHinh,
      ds: taiSan.theoLoai[loai].dsGiaoDich,
    })),
    dsNoiLamViec: dsNoiLamViec ?? [],
    dsLuong: dsLuong ?? [],
    dsThuNhapKhac: dsThuNhapKhac ?? [],
    dsMocTuThem: dsMocTuThem ?? [],
  });
};

export default useHoatDongGanDay;
