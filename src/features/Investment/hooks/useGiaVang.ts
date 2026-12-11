import { useCallback, useMemo } from 'react';
import { ENGUON_GIA, IGiaTaiSan, useCapNhatGiaVang, useGetGiaMoiNhat } from '../services';
import useLamMoiKhiFocus from './useLamMoiKhiFocus';

/**
 * @hook
 * @description Giá vàng: giá đã lưu (SQLite) + tự lấy giá PNJ khi mở / quay lại màn mà giá đã cũ
 * (quá THOI_GIAN_GIA_CU). Lấy giá lỗi vẫn dùng giá lưu lần trước, `loiCapNhat` để báo trên màn
 */
const useGiaVang = () => {
  const { data, isLoading } = useGetGiaMoiNhat();
  const capNhat = useCapNhatGiaVang();

  useLamMoiKhiFocus(capNhat);

  const giaTheoMa = useMemo(
    () => Object.fromEntries((data ?? []).map((item) => [item.maSanPham, item])),
    [data]
  ) as Record<string, IGiaTaiSan | undefined>;

  // Lần gần nhất xác nhận giá PNJ (lưu SQLite nên còn sau khi mở lại app / mất mạng)
  const giaPnj = (data ?? []).filter((item) => item.nguon === ENGUON_GIA.PNJ);
  const kiemTraLuc = giaPnj.reduce<string | null>(
    (max, item) => (!max || item.denLuc > max ? item.denLuc : max),
    null
  );
  const niemYetLuc = giaPnj.find((item) => item.niemYetLuc)?.niemYetLuc ?? null;

  const layGiaMuaVao = useCallback(
    (maSanPham: string) => giaTheoMa[maSanPham]?.giaMuaVao ?? null,
    [giaTheoMa]
  );

  return {
    giaTheoMa,
    layGiaMuaVao,
    isLoading,
    kiemTraLuc,
    niemYetLuc,
    dangCapNhat: capNhat.isFetching,
    loiCapNhat: capNhat.isError && !capNhat.isFetching,
    lamMoi: capNhat.refetch,
  };
};

export default useGiaVang;
