import { useCallback, useMemo } from 'react';
import {
  CAU_HINH_DAU_TU,
  ELOAI_TAI_SAN,
  EMA_THE_GIOI,
  TLoaiDauTu,
  useCapNhatGiaTheGioi,
  useGetGiaMoiNhat,
} from '../services';
import { quyDoiGiaTheGioi } from '../utils/common';
import useLamMoiKhiFocus from './useLamMoiKhiFocus';

/**
 * @hook
 * @description Giá thế giới của 1 loại tài sản (USD/oz), tỷ giá USD Vietcombank, giá quy đổi theo đơn
 * vị gốc (vàng đ/chỉ, bạc đ/lượng) và chênh lệch với giá bán ra của sản phẩm so sánh (SJC miếng, bạc
 * Phú Quý 999). Giá đã lưu SQLite + tự lấy lại khi vào màn mà giá đã cũ. Loại không có giá thế giới
 * (tiền số) => không lấy, lamMoi không làm gì
 */
const useGiaTheGioi = (loaiTaiSan: TLoaiDauTu) => {
  const cauHinh = CAU_HINH_DAU_TU[loaiTaiSan];
  const coTheGioi = !!cauHinh.maTheGioi;
  const { data, isLoading } = useGetGiaMoiNhat({ params: ELOAI_TAI_SAN.THE_GIOI });
  const { data: dsGiaTrongNuoc } = useGetGiaMoiNhat({ params: loaiTaiSan });
  const capNhat = useCapNhatGiaTheGioi({ options: { enabled: coTheGioi } });
  useLamMoiKhiFocus(capNhat, coTheGioi);
  const { refetch } = capNhat;
  const lamMoi = useCallback(async () => (coTheGioi ? refetch() : undefined), [coTheGioi, refetch]);

  return useMemo(() => {
    const kimLoai = data?.find((item) => item.maSanPham === cauHinh.maTheGioi) ?? null;
    const tyGia = data?.find((item) => item.maSanPham === EMA_THE_GIOI.USD_VND) ?? null;
    // Quy đổi theo tỷ giá bán (giá phải trả để mua USD), không có thì dùng giá mua
    const tyGiaQuyDoi = tyGia ? tyGia.giaBanRa ?? tyGia.giaMuaVao : null;
    const quyDoi =
      kimLoai && tyGiaQuyDoi && cauHinh.gramMoiDonViGoc
        ? quyDoiGiaTheGioi(kimLoai.giaMuaVao, tyGiaQuyDoi, cauHinh.gramMoiDonViGoc)
        : null;

    const giaSoSanh =
      dsGiaTrongNuoc?.find((item) => item.maSanPham === cauHinh.maSoSanh)?.giaBanRa ?? null;
    const chenhLech = quyDoi && giaSoSanh ? giaSoSanh - quyDoi : null;

    // Thời điểm cập nhật của 2 dòng đang dùng (kim loại + tỷ giá)
    const capNhatLuc = [kimLoai, tyGia].reduce<string | null>(
      (max, item) => (item && (!max || item.denLuc > max) ? item.denLuc : max),
      null
    );

    return {
      kimLoai,
      tyGia,
      tyGiaQuyDoi,
      quyDoi,
      giaSoSanh,
      chenhLech,
      phanTramChenh: chenhLech !== null && quyDoi ? (chenhLech / quyDoi) * 100 : null,
      capNhatLuc,
      isLoading,
      dangCapNhat: capNhat.isFetching,
      loiCapNhat: capNhat.isError && !capNhat.isFetching,
      lamMoi,
    };
  }, [data, dsGiaTrongNuoc, cauHinh, isLoading, capNhat.isFetching, capNhat.isError, lamMoi]);
};

export default useGiaTheGioi;
