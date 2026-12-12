import { useCallback, useMemo } from 'react';
import useDanhMuc from 'src/features/Investment/hooks/useDanhMuc';
import useDanhMucHienThi from 'src/features/Investment/hooks/useDanhMucHienThi';
import {
  ELOAI_TAI_SAN,
  EMA_THE_GIOI,
  IGiaTaiSan,
  TLoaiDauTu,
  useGetGiaMoiNhat,
  useGetGiaTruoc24h,
} from 'src/features/Investment/services';
import { bienDong24h, IDanhMucTong, tongTaiSan } from '../utils/home';

/** Danh mục 1 loại + giá 24h trước => số liệu cộng tổng */
const soLieuDanhMuc = (
  loai: TLoaiDauTu,
  danhMuc: ReturnType<typeof useDanhMuc>,
  dsGiaTruoc: IGiaTaiSan[] | undefined
): IDanhMucTong => {
  const giaTruoc = new Map((dsGiaTruoc ?? []).map((item) => [item.maSanPham, item.giaMuaVao]));
  return {
    loai,
    tienTe: danhMuc.cauHinh.tienTe,
    giaTri: danhMuc.tong.giaTri,
    tongVon: danhMuc.tong.tongVon,
    laiDaChot: danhMuc.tong.laiDaChot,
    bienDong24h: bienDong24h(
      danhMuc.dsDangGiu.map((item) => ({
        soLuong: item.soLuong,
        giaHienTai: item.gia?.giaMuaVao ?? null,
        phanTram24h: item.gia?.phanTram24h ?? null,
        giaTruoc: giaTruoc.get(item.maSanPham) ?? null,
      }))
    ),
  };
};

/**
 * @hook
 * @description Tài sản đầu tư cho Trang chủ: danh mục vàng, bạc, tiền số (như tab Đầu tư, chỉ lấy
 * giá danh mục đang hiện) + tổng quy ra đồng (tiền số nhân tỷ giá USDT/VND, chưa có thì USD
 * Vietcombank) + biến động 24h. Danh mục có giao dịch mới cộng vào tổng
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
  const { data: dsTheGioi } = useGetGiaMoiNhat({ params: ELOAI_TAI_SAN.THE_GIOI });

  const tyGiaUsdt = useMemo(() => {
    const usdt = dsTheGioi?.find((item) => item.maSanPham === EMA_THE_GIOI.USDT_VND);
    if (usdt) return usdt.giaMuaVao;
    const usd = dsTheGioi?.find((item) => item.maSanPham === EMA_THE_GIOI.USD_VND);
    return usd ? usd.giaBanRa ?? usd.giaMuaVao : null;
  }, [dsTheGioi]);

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

  const tong = tongTaiSan(
    dsCoGiaoDich.map((loai) => soLieuDanhMuc(loai, theoLoai[loai], truocTheoLoai[loai])),
    tyGiaUsdt
  );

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
    tong,
    dangCapNhat: dsHien.some((loai) => theoLoai[loai].dangCapNhat),
    lamMoi,
  };
};

export default useTaiSanDauTu;
