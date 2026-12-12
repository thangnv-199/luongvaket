import { useCallback } from 'react';
import useDanhMuc from 'src/features/Investment/hooks/useDanhMuc';
import useDanhMucHienThi from 'src/features/Investment/hooks/useDanhMucHienThi';
import {
  ELOAI_TAI_SAN,
  IGiaTaiSan,
  TLoaiDauTu,
  useGetGiaTruoc24h,
} from 'src/features/Investment/services';
import { bienDong24h } from '../utils/home';

/**
 * @hook
 * @description Danh mục đầu tư cho Trang chủ: vàng, bạc, tiền số như tab Đầu tư (chỉ lấy giá danh
 * mục đang hiện), kèm biến động 24h của từng danh mục theo tiền tệ của danh mục (không quy đổi):
 * tiền số theo % 24h CoinGecko, vàng/bạc theo giá đã lưu cách đây 24h
 */
const useTaiSanDauTu = () => {
  const { dsHien, dsCoGiaoDich, daTai } = useDanhMucHienThi();
  const vang = useDanhMuc(ELOAI_TAI_SAN.VANG, dsHien.includes(ELOAI_TAI_SAN.VANG));
  const bac = useDanhMuc(ELOAI_TAI_SAN.BAC, dsHien.includes(ELOAI_TAI_SAN.BAC));
  const tienSo = useDanhMuc(ELOAI_TAI_SAN.TIEN_SO, dsHien.includes(ELOAI_TAI_SAN.TIEN_SO));
  const { data: truocVang } = useGetGiaTruoc24h({
    params: ELOAI_TAI_SAN.VANG,
    options: { enabled: dsCoGiaoDich.includes(ELOAI_TAI_SAN.VANG) },
  });
  const { data: truocBac } = useGetGiaTruoc24h({
    params: ELOAI_TAI_SAN.BAC,
    options: { enabled: dsCoGiaoDich.includes(ELOAI_TAI_SAN.BAC) },
  });

  const theoLoai: Record<TLoaiDauTu, ReturnType<typeof useDanhMuc>> = {
    [ELOAI_TAI_SAN.VANG]: vang,
    [ELOAI_TAI_SAN.BAC]: bac,
    [ELOAI_TAI_SAN.TIEN_SO]: tienSo,
  };
  const truocTheoLoai: Record<TLoaiDauTu, IGiaTaiSan[] | undefined> = {
    [ELOAI_TAI_SAN.VANG]: truocVang,
    [ELOAI_TAI_SAN.BAC]: truocBac,
    // Tiền số dùng % 24h của CoinGecko
    [ELOAI_TAI_SAN.TIEN_SO]: undefined,
  };

  /** Biến động 24h của 1 danh mục (tiền tệ của danh mục), không tính được => null */
  const layBienDong24h = (loai: TLoaiDauTu) => {
    const giaTruoc = new Map(
      (truocTheoLoai[loai] ?? []).map((item) => [item.maSanPham, item.giaMuaVao])
    );
    return bienDong24h(
      theoLoai[loai].dsDangGiu.map((item) => ({
        soLuong: item.soLuong,
        giaHienTai: item.gia?.giaMuaVao ?? null,
        phanTram24h: item.gia?.phanTram24h ?? null,
        giaTruoc: giaTruoc.get(item.maSanPham) ?? null,
      }))
    );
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
    layBienDong24h,
    lamMoi,
  };
};

export default useTaiSanDauTu;
