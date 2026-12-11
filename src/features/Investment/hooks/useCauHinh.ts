import { useMemo } from 'react';
import {
  CAU_HINH_DAU_TU,
  gopSanPhamThem,
  ICauHinhDauTu,
  TLoaiDauTu,
  useGetSanPhamThem,
} from '../services';

/**
 * @hook
 * @description Cấu hình 1 loại tài sản, dsSanPham gộp thêm sản phẩm người dùng tự thêm (tiền số: coin
 * tìm trên CoinGecko, bảng san_pham_dau_tu) sau danh sách có sẵn
 */
const useCauHinh = (loaiTaiSan: TLoaiDauTu): ICauHinhDauTu => {
  const goc = CAU_HINH_DAU_TU[loaiTaiSan];
  const { data } = useGetSanPhamThem({
    params: loaiTaiSan,
    options: { enabled: !!goc.choThemSanPham },
  });

  return useMemo(
    () => (goc.choThemSanPham && data?.length ? gopSanPhamThem(goc, data) : goc),
    [goc, data]
  );
};

export default useCauHinh;
