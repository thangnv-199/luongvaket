import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { useGetThongTinCaNhan } from 'src/features/Account/services';
import {
  tangLuongGiaDinhAtom,
  useGetDanhSachMucDong,
  useGetDanhSachQuaTrinhDong,
} from '../services';
import { uocTinhLuongHuu } from '../utils/pension';

/**
 * @hook
 * @description Ước tính lương hưu từ ngày sinh + giới tính (Thông tin cá nhân) và quá trình đóng
 * BHXH (SQLite). uocTinh = null khi thiếu dữ liệu: thieuThongTin (chưa nhập ngày sinh/giới tính),
 * chuaCoQuaTrinh (chưa nhập quá trình đóng). Dùng chung cho card và màn ước tính
 */
const useUocTinhLuongHuu = () => {
  const { data: thongTin, isLoading: isLoadingThongTin } = useGetThongTinCaNhan();
  const { data: dsQuaTrinh, isLoading: isLoadingQuaTrinh } = useGetDanhSachQuaTrinhDong();
  const { data: dsMucDong, isLoading: isLoadingMucDong } = useGetDanhSachMucDong();
  const tangLuongMoiNam = useAtomValue(tangLuongGiaDinhAtom);

  const ngaySinh = thongTin?.ngaySinh ?? null;
  const gioiTinh = thongTin?.gioiTinh ?? null;
  const thieuThongTin = !ngaySinh || !gioiTinh;
  const chuaCoQuaTrinh = !dsQuaTrinh?.length;

  const uocTinh = useMemo(
    () =>
      ngaySinh && gioiTinh && dsQuaTrinh?.length
        ? uocTinhLuongHuu({
            ngaySinh,
            gioiTinh,
            dsQuaTrinh,
            dsMucDong: dsMucDong ?? [],
            tangLuongMoiNam,
          })
        : null,
    [ngaySinh, gioiTinh, dsQuaTrinh, dsMucDong, tangLuongMoiNam]
  );

  return {
    uocTinh,
    gioiTinh,
    thieuThongTin,
    chuaCoQuaTrinh,
    isLoading: isLoadingThongTin || isLoadingQuaTrinh || isLoadingMucDong,
  };
};

export default useUocTinhLuongHuu;
