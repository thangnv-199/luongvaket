import { useCallback } from 'react';
import useDanhMuc from 'src/features/Investment/hooks/useDanhMuc';
import useDanhMucHienThi from 'src/features/Investment/hooks/useDanhMucHienThi';
import { ELOAI_TAI_SAN, TLoaiDauTu } from 'src/features/Investment/services';

/**
 * @hook
 * @description Danh mục đầu tư cho Trang chủ: vàng, bạc, tiền số như tab Đầu tư (chỉ lấy giá danh
 * mục đang hiện, để nhắc chưa có giá / lỗi giá), theo tiền tệ của danh mục (không quy đổi)
 */
const useTaiSanDauTu = () => {
  const { dsHien, dsCoGiaoDich, daTai } = useDanhMucHienThi();
  const vang = useDanhMuc(ELOAI_TAI_SAN.VANG, dsHien.includes(ELOAI_TAI_SAN.VANG));
  const bac = useDanhMuc(ELOAI_TAI_SAN.BAC, dsHien.includes(ELOAI_TAI_SAN.BAC));
  const tienSo = useDanhMuc(ELOAI_TAI_SAN.TIEN_SO, dsHien.includes(ELOAI_TAI_SAN.TIEN_SO));

  const theoLoai: Record<TLoaiDauTu, ReturnType<typeof useDanhMuc>> = {
    [ELOAI_TAI_SAN.VANG]: vang,
    [ELOAI_TAI_SAN.BAC]: bac,
    [ELOAI_TAI_SAN.TIEN_SO]: tienSo,
  };

  const { lamMoi: lamMoiVang } = vang;
  const { lamMoi: lamMoiBac } = bac;
  const { lamMoi: lamMoiTienSo } = tienSo;
  const lamMoi = useCallback(
    () => Promise.all([lamMoiVang(), lamMoiBac(), lamMoiTienSo()]),
    [lamMoiVang, lamMoiBac, lamMoiTienSo]
  );

  return {
    daTai,
    dsHien,
    dsCoGiaoDich,
    theoLoai,
    lamMoi,
  };
};

export default useTaiSanDauTu;
