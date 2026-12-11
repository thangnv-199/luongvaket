import { useMemo } from 'react';
import {
  ELOAI_TAI_SAN,
  ELOAI_VANG,
  EMA_THE_GIOI,
  useCapNhatGiaTheGioi,
  useGetGiaMoiNhat,
} from '../services';
import { quyDoiGiaTheGioi } from '../utils/gold';
import useLamMoiKhiFocus from './useLamMoiKhiFocus';

/**
 * @hook
 * @description Giá vàng thế giới (USD/oz), tỷ giá USD Vietcombank, giá quy đổi đ/chỉ và chênh lệch
 * với giá bán ra vàng miếng SJC. Giá đã lưu SQLite + tự lấy lại khi vào màn mà giá đã cũ
 */
const useGiaTheGioi = () => {
  const { data, isLoading } = useGetGiaMoiNhat({ params: ELOAI_TAI_SAN.THE_GIOI });
  const { data: dsGiaVang } = useGetGiaMoiNhat();
  const capNhat = useCapNhatGiaTheGioi();
  useLamMoiKhiFocus(capNhat);

  return useMemo(() => {
    const vang = data?.find((item) => item.maSanPham === EMA_THE_GIOI.XAU_USD) ?? null;
    const tyGia = data?.find((item) => item.maSanPham === EMA_THE_GIOI.USD_VND) ?? null;
    // Quy đổi theo tỷ giá bán (giá phải trả để mua USD), không có thì dùng giá mua
    const tyGiaQuyDoi = tyGia ? tyGia.giaBanRa ?? tyGia.giaMuaVao : null;
    const quyDoi = vang && tyGiaQuyDoi ? quyDoiGiaTheGioi(vang.giaMuaVao, tyGiaQuyDoi) : null;

    const giaSjc =
      dsGiaVang?.find((item) => item.maSanPham === ELOAI_VANG.MIENG_SJC)?.giaBanRa ?? null;
    const chenhLech = quyDoi && giaSjc ? giaSjc - quyDoi : null;

    const capNhatLuc = (data ?? []).reduce<string | null>(
      (max, item) => (!max || item.denLuc > max ? item.denLuc : max),
      null
    );

    return {
      vang,
      tyGia,
      tyGiaQuyDoi,
      quyDoi,
      giaSjc,
      chenhLech,
      phanTramChenh: chenhLech !== null && quyDoi ? (chenhLech / quyDoi) * 100 : null,
      capNhatLuc,
      isLoading,
      dangCapNhat: capNhat.isFetching,
      loiCapNhat: capNhat.isError && !capNhat.isFetching,
      lamMoi: capNhat.refetch,
    };
  }, [data, dsGiaVang, isLoading, capNhat.isFetching, capNhat.isError, capNhat.refetch]);
};

export default useGiaTheGioi;
