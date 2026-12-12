import { useMemo } from 'react';
import {
  useGetDanhSachMocTuThem,
  useGetDanhSachMucLuong,
  useGetDanhSachNoiLamViec,
  useGetDanhSachThuNhapKhac,
} from '../services';
import { taoTimelineSuNghiep, tomTatSuNghiep } from '../utils/career';

/**
 * @hook
 * @description Timeline sự nghiệp từ nơi làm việc, mức lương, thưởng (thu nhập khác) và mốc tự
 * thêm (SQLite): danh sách mốc mới nhất trước + tổng quan. Dùng ở tab Cột mốc màn Nơi làm việc
 */
const useTimelineSuNghiep = () => {
  const { data: dsNoiLamViec, isLoading: isLoadingNoiLamViec } = useGetDanhSachNoiLamViec();
  const { data: dsLuong, isLoading: isLoadingLuong } = useGetDanhSachMucLuong();
  const { data: dsThuNhapKhac, isLoading: isLoadingThuNhap } = useGetDanhSachThuNhapKhac();
  const { data: dsMocTuThem, isLoading: isLoadingMoc } = useGetDanhSachMocTuThem();

  const dsMoc = useMemo(
    () =>
      taoTimelineSuNghiep({
        dsNoiLamViec: dsNoiLamViec ?? [],
        dsLuong: dsLuong ?? [],
        dsThuNhapKhac: dsThuNhapKhac ?? [],
        dsMocTuThem: dsMocTuThem ?? [],
      }),
    [dsNoiLamViec, dsLuong, dsThuNhapKhac, dsMocTuThem]
  );

  const tomTat = useMemo(
    () => tomTatSuNghiep({ dsNoiLamViec: dsNoiLamViec ?? [], dsLuong: dsLuong ?? [], dsMoc }),
    [dsNoiLamViec, dsLuong, dsMoc]
  );

  return {
    dsMoc,
    tomTat,
    isLoading: isLoadingNoiLamViec || isLoadingLuong || isLoadingThuNhap || isLoadingMoc,
  };
};

export default useTimelineSuNghiep;
