import { useCallback, useMemo } from 'react';
import {
  CAU_HINH_DAU_TU,
  IGiaTaiSan,
  TLoaiDauTu,
  useCapNhatGia,
  useGetGiaMoiNhat,
} from '../services';
import useLamMoiKhiFocus from './useLamMoiKhiFocus';

/**
 * @hook
 * @description Giá 1 loại tài sản: giá đã lưu (SQLite) + tự lấy giá từ nguồn tự động (vàng: PNJ,
 * bạc: Phú Quý) khi mở / quay lại màn mà giá đã cũ (quá THOI_GIAN_GIA_CU). Lấy giá lỗi vẫn dùng giá
 * lưu lần trước, `loiCapNhat` để báo trên màn. layGia = false => chỉ đọc giá đã lưu, không gọi nguồn
 * (danh mục đang ẩn ở tab Đầu tư)
 */
const useGiaTaiSan = (loaiTaiSan: TLoaiDauTu, layGia = true) => {
  const cauHinh = CAU_HINH_DAU_TU[loaiTaiSan];
  const { data, isLoading } = useGetGiaMoiNhat({ params: loaiTaiSan });
  const capNhat = useCapNhatGia({ params: loaiTaiSan, options: { enabled: layGia } });
  useLamMoiKhiFocus(capNhat, layGia);
  const { refetch } = capNhat;
  // refetch() vẫn chạy khi enabled = false => chặn ở đây
  const lamMoi = useCallback(
    () => (layGia ? refetch() : Promise.resolve(undefined)),
    [layGia, refetch]
  );

  const giaTheoMa = useMemo(
    () => Object.fromEntries((data ?? []).map((item) => [item.maSanPham, item])),
    [data]
  ) as Record<string, IGiaTaiSan | undefined>;

  // Lần gần nhất xác nhận giá từ nguồn tự động (lưu SQLite nên còn sau khi mở lại app / mất mạng)
  const giaTuDong = (data ?? []).filter((item) => item.nguon === cauHinh.nguonGia);
  const kiemTraLuc = giaTuDong.reduce<string | null>(
    (max, item) => (!max || item.denLuc > max ? item.denLuc : max),
    null
  );
  const niemYetLuc = giaTuDong.find((item) => item.niemYetLuc)?.niemYetLuc ?? null;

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
    lamMoi,
  };
};

export default useGiaTaiSan;
