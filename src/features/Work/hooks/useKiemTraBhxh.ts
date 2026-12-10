import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { useGetThongTinCaNhan } from 'src/features/Account/services';
import {
  EMUC_DO_VAN_DE,
  useGetDanhSachMucDong,
  useGetDanhSachMucLuong,
  useGetDanhSachNoiLamViec,
  useGetDanhSachQuaTrinhDong,
  vanDeDaBoQuaAtom,
  vungLuongAtom,
} from '../services';
import { kiemTraQuyenLoiBhxh } from '../utils/insuranceCheck';
import useNguoiPhuThuoc from './useNguoiPhuThuoc';

/**
 * @hook
 * @description Kiểm tra quyền lợi BHXH từ nơi làm việc + mức lương, quá trình + mức đóng, ngày
 * sinh + giới tính (để ước tính ảnh hưởng lương hưu). Tách vấn đề đang mở / đã bỏ qua theo
 * vanDeDaBoQuaAtom, đếm số vấn đề cần xử lý / nên kiểm tra (không tính đã bỏ qua). Dùng chung cho card BHXH và tab Kiểm tra
 */
const useKiemTraBhxh = () => {
  const { data: dsNoiLamViec, isLoading: isLoadingNoiLamViec } = useGetDanhSachNoiLamViec();
  const { data: dsLuong, isLoading: isLoadingLuong } = useGetDanhSachMucLuong();
  const { data: dsQuaTrinh, isLoading: isLoadingQuaTrinh } = useGetDanhSachQuaTrinhDong();
  const { data: dsMucDong, isLoading: isLoadingMucDong } = useGetDanhSachMucDong();
  const { data: thongTinCaNhan, isLoading: isLoadingCaNhan } = useGetThongTinCaNhan();
  const vungChung = useAtomValue(vungLuongAtom);
  const dsDaBoQua = useAtomValue(vanDeDaBoQuaAtom);
  const { ds: dsNguoiPhuThuoc, isLoading: isLoadingPhuThuoc } = useNguoiPhuThuoc();

  const ngaySinh = thongTinCaNhan?.ngaySinh ?? null;
  const gioiTinh = thongTinCaNhan?.gioiTinh ?? null;

  const ketQua = useMemo(
    () =>
      kiemTraQuyenLoiBhxh({
        dsNoiLamViec: dsNoiLamViec ?? [],
        dsLuong: dsLuong ?? [],
        dsQuaTrinh: dsQuaTrinh ?? [],
        dsMucDong: dsMucDong ?? [],
        vungChung,
        dsNguoiPhuThuoc,
        ngaySinh,
        gioiTinh,
      }),
    [dsNoiLamViec, dsLuong, dsQuaTrinh, dsMucDong, vungChung, dsNguoiPhuThuoc, ngaySinh, gioiTinh]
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
    soCanXuLy: dsMo.filter((item) => item.mucDo === EMUC_DO_VAN_DE.CAN_XU_LY).length,
    soNenKiemTra: dsMo.filter((item) => item.mucDo === EMUC_DO_VAN_DE.NEN_KIEM_TRA).length,
    chuaCoNoiLamViec: !dsNoiLamViec?.length,
    isLoading:
      isLoadingNoiLamViec ||
      isLoadingLuong ||
      isLoadingQuaTrinh ||
      isLoadingMucDong ||
      isLoadingCaNhan ||
      isLoadingPhuThuoc,
  };
};

export default useKiemTraBhxh;
