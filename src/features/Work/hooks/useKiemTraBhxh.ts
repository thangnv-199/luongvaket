import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { useGetThongTinCaNhan } from 'src/features/Account/services';
import {
  soNguoiPhuThuocAtom,
  useGetDanhSachMucDong,
  useGetDanhSachMucLuong,
  useGetDanhSachNoiLamViec,
  useGetDanhSachQuaTrinhDong,
  useGetThongTinBhxh,
  vanDeDaBoQuaAtom,
  vungLuongAtom,
} from '../services';
import { kiemTraQuyenLoiBhxh } from '../utils/insuranceCheck';

/**
 * @hook
 * @description Kiểm tra quyền lợi BHXH từ nơi làm việc + mức lương, quá trình + mức đóng, thông
 * tin sổ/thẻ, ngày sinh + giới tính (để ước tính ảnh hưởng lương hưu). Tách vấn đề đang mở /
 * đã bỏ qua theo vanDeDaBoQuaAtom. Dùng chung cho card và màn kiểm tra
 */
const useKiemTraBhxh = () => {
  const { data: dsNoiLamViec, isLoading: isLoadingNoiLamViec } = useGetDanhSachNoiLamViec();
  const { data: dsLuong, isLoading: isLoadingLuong } = useGetDanhSachMucLuong();
  const { data: dsQuaTrinh, isLoading: isLoadingQuaTrinh } = useGetDanhSachQuaTrinhDong();
  const { data: dsMucDong, isLoading: isLoadingMucDong } = useGetDanhSachMucDong();
  const { data: thongTinBhxh, isLoading: isLoadingBhxh } = useGetThongTinBhxh();
  const { data: thongTinCaNhan, isLoading: isLoadingCaNhan } = useGetThongTinCaNhan();
  const vungChung = useAtomValue(vungLuongAtom);
  const soNguoiPhuThuoc = useAtomValue(soNguoiPhuThuocAtom);
  const dsDaBoQua = useAtomValue(vanDeDaBoQuaAtom);

  const ngaySinh = thongTinCaNhan?.ngaySinh ?? null;
  const gioiTinh = thongTinCaNhan?.gioiTinh ?? null;

  const ketQua = useMemo(
    () =>
      kiemTraQuyenLoiBhxh({
        dsNoiLamViec: dsNoiLamViec ?? [],
        dsLuong: dsLuong ?? [],
        dsQuaTrinh: dsQuaTrinh ?? [],
        dsMucDong: dsMucDong ?? [],
        thongTinBhxh,
        vungChung,
        soNguoiPhuThuoc,
        ngaySinh,
        gioiTinh,
      }),
    [
      dsNoiLamViec,
      dsLuong,
      dsQuaTrinh,
      dsMucDong,
      thongTinBhxh,
      vungChung,
      soNguoiPhuThuoc,
      ngaySinh,
      gioiTinh,
    ]
  );

  const { dsMo, dsBoQua } = useMemo(() => {
    const daBoQua = new Set(dsDaBoQua);
    return {
      dsMo: ketQua.dsVanDe.filter((item) => !daBoQua.has(item.key)),
      dsBoQua: ketQua.dsVanDe.filter((item) => daBoQua.has(item.key)),
    };
  }, [ketQua, dsDaBoQua]);

  return {
    duDuLieu: ketQua.duDuLieu,
    luongHuu: ketQua.luongHuu,
    dsMo,
    dsBoQua,
    chuaCoNoiLamViec: !dsNoiLamViec?.length,
    isLoading:
      isLoadingNoiLamViec ||
      isLoadingLuong ||
      isLoadingQuaTrinh ||
      isLoadingMucDong ||
      isLoadingBhxh ||
      isLoadingCaNhan,
  };
};

export default useKiemTraBhxh;
