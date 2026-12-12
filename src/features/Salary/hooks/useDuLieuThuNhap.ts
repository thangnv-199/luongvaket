import { useMemo } from 'react';
import {
  useGetDanhSachMucLuong,
  useGetDanhSachNoiLamViec,
  useGetDanhSachThuNhapKhac,
} from '../services';
import { tinhDuLieuThuNhap } from '../utils/income';

/**
 * @hook
 * @description Dữ liệu thống kê thu nhập: nơi làm việc + mức lương + thu nhập ngoài lương (SQLite)
 * và thu nhập theo tháng tính từ đó. Dùng chung cho card ở tab và màn Thống kê thu nhập
 */
const useDuLieuThuNhap = () => {
  const { data: dsNoiLamViec, isLoading: isLoadingViTri } = useGetDanhSachNoiLamViec();
  const { data: dsLuong, isLoading: isLoadingLuong } = useGetDanhSachMucLuong();
  const { data: dsKhac, isLoading: isLoadingKhac } = useGetDanhSachThuNhapKhac();

  const duLieu = useMemo(
    () => tinhDuLieuThuNhap(dsNoiLamViec ?? [], dsLuong ?? [], dsKhac ?? []),
    [dsNoiLamViec, dsLuong, dsKhac]
  );

  return {
    duLieu,
    dsNoiLamViec: dsNoiLamViec ?? [],
    dsLuong: dsLuong ?? [],
    dsKhac: dsKhac ?? [],
    isLoading: isLoadingViTri || isLoadingLuong || isLoadingKhac,
  };
};

export default useDuLieuThuNhap;
