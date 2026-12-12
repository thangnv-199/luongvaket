import {
  InfiniteData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  UseQueryResult,
} from '@tanstack/react-query';
import { IInfiniteQueryParams, IQueryParams } from 'src/services/types';
import { chuanHoaTuKhoaCoin } from '../utils/crypto';
import {
  capNhatGiaTienSo,
  layBieuDoGia,
  layBieuDoGiaKey,
  layChiTietCoin,
  layChiTietCoinKey,
  layGiaCoinTheoDoi,
  layGiaCoinTheoDoiKey,
  layNenGia,
  layNenGiaKey,
  layThiTruongCoin,
  layThiTruongCoinKey,
  timCoin,
  timCoinKey,
} from './Crypto.api';
import { EKHUNG_BIEU_DO, SO_COIN_MOI_TRANG } from './Crypto.enum';
import { capNhatGiaVang } from './Gold.api';
import {
  getLanNhapGanNhat,
  getLanNhapGanNhatKey,
  getLenhDaNhap,
  getLenhDaNhapKey,
  timCoinTheoKyHieu,
  timCoinTheoKyHieuKey,
} from './Import.api';
import { ENGUON_NHAP } from './Import.enum';
import type { ILanNhap } from './Import.type';
import {
  capNhatGiaTheGioi,
  capNhatGiaTheGioiKey,
  getCoinTheoDoi,
  getCoinTheoDoiKey,
  getDanhSachGiaoDich,
  getDanhSachGiaoDichKey,
  getGiaMoiNhat,
  getGiaMoiNhatKey,
  getGiaTaiLuc,
  getGiaoDich,
  getGiaoDichKey,
  getSanPhamThem,
  getSanPhamThemKey,
} from './Investment.api';
import { ELOAI_TAI_SAN, THOI_GIAN_GIA_CU, TLoaiDauTu } from './Investment.enum';
import {
  IChiTietCoin,
  ICoinTheoDoi,
  ICoinThiTruong,
  IDiemGia,
  IGiaCoinTheoDoi,
  IGiaoDichDauTu,
  INenGia,
  IGiaTaiSan,
  IKetQuaTimCoin,
  ISanPhamThem,
} from './Investment.type';
import { capNhatGiaBac } from './Silver.api';

/** Hàm lấy giá tự động (lưu SQLite, trả thời điểm lấy) theo loại tài sản */
const CAP_NHAT_GIA: Record<TLoaiDauTu, () => Promise<string>> = {
  [ELOAI_TAI_SAN.VANG]: capNhatGiaVang,
  [ELOAI_TAI_SAN.BAC]: capNhatGiaBac,
  [ELOAI_TAI_SAN.TIEN_SO]: capNhatGiaTienSo,
};
export const capNhatGiaKey = 'capNhatGia';

/**
 * @query
 * @description Toàn bộ giao dịch của 1 loại tài sản (SQLite), mới nhất trước
 */
export const useGetDanhSachGiaoDich = ({
  params,
  options,
}: IQueryParams<TLoaiDauTu> & { params: TLoaiDauTu }): UseQueryResult<IGiaoDichDauTu[]> => {
  return useQuery({
    queryKey: [getDanhSachGiaoDichKey, params],
    queryFn: () => getDanhSachGiaoDich(params),
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 giao dịch. Không truyền id (thêm mới) thì không chạy
 */
export const useGetGiaoDich = ({
  params,
  options,
}: IQueryParams<number | undefined> = {}): UseQueryResult<IGiaoDichDauTu | null> => {
  return useQuery({
    queryKey: [getGiaoDichKey, params],
    queryFn: () => getGiaoDich(params!),
    enabled: !!params,
    ...options,
  });
};

/**
 * @query
 * @description Giá mới nhất đã lưu của từng sản phẩm của 1 loại tài sản (SQLite, có cả khi mất mạng)
 */
export const useGetGiaMoiNhat = ({
  params,
  options,
}: IQueryParams<ELOAI_TAI_SAN> & { params: ELOAI_TAI_SAN }): UseQueryResult<IGiaTaiSan[]> => {
  return useQuery({
    queryKey: [getGiaMoiNhatKey, params],
    queryFn: () => getGiaMoiNhat(params),
    ...options,
  });
};

/**
 * @query
 * @description Giá đã lưu của từng sản phẩm cách đây 24 giờ (SQLite). Key con của getGiaMoiNhatKey
 * => lấy giá mới xong (invalidate [getGiaMoiNhatKey, loai]) thì tính lại mốc 24h
 */
export const useGetGiaTruoc24h = ({
  params,
  options,
}: IQueryParams<ELOAI_TAI_SAN> & { params: ELOAI_TAI_SAN }): UseQueryResult<IGiaTaiSan[]> => {
  return useQuery({
    queryKey: [getGiaMoiNhatKey, params, 'truoc24h'],
    queryFn: () => getGiaTaiLuc(params, new Date(Date.now() - 24 * 3600 * 1000).toISOString()),
    ...options,
  });
};

/**
 * @query
 * @description Sản phẩm người dùng tự thêm của 1 loại tài sản (tiền số: coin), SQLite
 */
export const useGetSanPhamThem = ({
  params,
  options,
}: IQueryParams<TLoaiDauTu> & { params: TLoaiDauTu }): UseQueryResult<ISanPhamThem[]> => {
  return useQuery({
    queryKey: [getSanPhamThemKey, params],
    queryFn: () => getSanPhamThem(params),
    ...options,
  });
};

/**
 * @query
 * @description Tìm coin trên CoinGecko (từ 2 ký tự). Kết quả giữ 5 phút để gõ lại không gọi lại
 * (CoinGecko giới hạn số lần gọi)
 */
export const useTimCoin = ({ params, options }: IQueryParams<string> & { params: string }) => {
  const tuKhoa = chuanHoaTuKhoaCoin(params);
  return useQuery<IKetQuaTimCoin[]>({
    queryKey: [timCoinKey, tuKhoa.toLowerCase()],
    queryFn: () => timCoin(tuKhoa),
    enabled: tuKhoa.length >= 2,
    staleTime: THOI_GIAN_GIA_CU,
    retry: false,
    ...options,
  });
};

/**
 * @query
 * @description Bảng giá thị trường tiền số (CoinGecko), phân trang theo vốn hoá. params = từ khoá tìm
 * theo mã / tên (từ 2 ký tự, ngắn hơn => toàn bộ; tìm thì chỉ 1 trang). Giữ THOI_GIAN_GIA_CU
 * (CoinGecko giới hạn số lần gọi), trang sau chỉ có khi trang cuối đủ SO_COIN_MOI_TRANG coin
 */
export const useThiTruongCoin = ({ params, options }: IInfiniteQueryParams<string> = {}) => {
  const tuKhoa = chuanHoaTuKhoaCoin(params ?? '');
  const tim = tuKhoa.length >= 2 ? tuKhoa : '';
  return useInfiniteQuery<
    ICoinThiTruong[],
    Error,
    InfiniteData<ICoinThiTruong[]>,
    string[],
    number
  >({
    queryKey: [layThiTruongCoinKey, tim.toLowerCase()],
    queryFn: ({ pageParam }) => layThiTruongCoin({ trang: pageParam, tuKhoa: tim || undefined }),
    initialPageParam: 1,
    getNextPageParam: (trangCuoi, dsTrang) =>
      !tim && trangCuoi.length >= SO_COIN_MOI_TRANG ? dsTrang.length + 1 : undefined,
    staleTime: THOI_GIAN_GIA_CU,
    gcTime: THOI_GIAN_GIA_CU,
    retry: false,
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 coin (CoinGecko, params = id CoinGecko). Giữ THOI_GIAN_GIA_CU (CoinGecko
 * giới hạn số lần gọi), chỉ xem không lưu SQLite
 */
export const useChiTietCoin = ({
  params,
  options,
}: IQueryParams<string> & { params: string }): UseQueryResult<IChiTietCoin> => {
  return useQuery({
    queryKey: [layChiTietCoinKey, params],
    queryFn: () => layChiTietCoin(params),
    staleTime: THOI_GIAN_GIA_CU,
    gcTime: THOI_GIAN_GIA_CU,
    retry: false,
    ...options,
  });
};

/**
 * @query
 * @description Biểu đồ giá 1 coin theo khung thời gian (CoinGecko). Chỉ gọi khung đang chọn, giữ
 * THOI_GIAN_GIA_CU để đổi qua lại không gọi lại
 */
export const useBieuDoGia = ({
  params,
  options,
}: IQueryParams<{ ma: string; khung: EKHUNG_BIEU_DO }> & {
  params: { ma: string; khung: EKHUNG_BIEU_DO };
}): UseQueryResult<IDiemGia[]> => {
  return useQuery({
    queryKey: [layBieuDoGiaKey, params.ma, params.khung],
    queryFn: () => layBieuDoGia(params),
    staleTime: THOI_GIAN_GIA_CU,
    gcTime: THOI_GIAN_GIA_CU,
    retry: false,
    ...options,
  });
};

/**
 * @query
 * @description Nến giá 1 coin theo khung (CoinGecko), cho popup mở / đóng / cao / thấp khi chạm biểu
 * đồ. Giữ THOI_GIAN_GIA_CU như useBieuDoGia
 */
export const useNenGia = ({
  params,
  options,
}: IQueryParams<{ ma: string; khung: EKHUNG_BIEU_DO }> & {
  params: { ma: string; khung: EKHUNG_BIEU_DO };
}): UseQueryResult<INenGia[]> => {
  return useQuery({
    queryKey: [layNenGiaKey, params.ma, params.khung],
    queryFn: () => layNenGia(params),
    staleTime: THOI_GIAN_GIA_CU,
    gcTime: THOI_GIAN_GIA_CU,
    retry: false,
    ...options,
  });
};

/**
 * @query
 * @description Lấy giá tự động của 1 loại tài sản (vàng: PNJ, bạc: Phú Quý, tiền số: CoinGecko) rồi lưu SQLite
 * (data = thời điểm lấy). Khác mặc định của app (staleTime Infinity): coi là cũ sau THOI_GIAN_GIA_CU
 * để vào màn lại thì tự lấy giá mới
 */
export const useCapNhatGia = ({
  params,
  options,
}: IQueryParams<TLoaiDauTu> & { params: TLoaiDauTu }) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [capNhatGiaKey, params],
    queryFn: async () => {
      const luc = await CAP_NHAT_GIA[params]();
      queryClient.invalidateQueries({ queryKey: [getGiaMoiNhatKey, params] });
      return luc;
    },
    staleTime: THOI_GIAN_GIA_CU,
    retry: 1,
    ...options,
  });
};

/**
 * @query
 * @description Lấy giá vàng + bạc thế giới và tỷ giá USD rồi lưu SQLite (data = thời điểm lấy), cũ
 * sau THOI_GIAN_GIA_CU như useCapNhatGia
 */
export const useCapNhatGiaTheGioi = ({ options }: IQueryParams<undefined> = {}) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [capNhatGiaTheGioiKey],
    queryFn: async () => {
      const luc = await capNhatGiaTheGioi();
      queryClient.invalidateQueries({ queryKey: [getGiaMoiNhatKey, ELOAI_TAI_SAN.THE_GIOI] });
      return luc;
    },
    staleTime: THOI_GIAN_GIA_CU,
    retry: 1,
    ...options,
  });
};

/**
 * @query
 * @description Lệnh của 1 sàn đã nhập (chống nhập trùng ở màn nhập file)
 */
export const useGetLenhDaNhap = ({
  params,
  options,
}: IQueryParams<ENGUON_NHAP> & { params: ENGUON_NHAP }): UseQueryResult<
  { maNgoai: string; giaoDichId: number }[]
> => {
  return useQuery({
    queryKey: [getLenhDaNhapKey, params],
    queryFn: () => getLenhDaNhap(params),
    ...options,
  });
};

/**
 * @query
 * @description Lần nhập file gần nhất còn giao dịch (hoàn tác)
 */
export const useGetLanNhapGanNhat = ({
  options,
}: IQueryParams = {}): UseQueryResult<ILanNhap | null> => {
  return useQuery({
    queryKey: [getLanNhapGanNhatKey],
    queryFn: getLanNhapGanNhat,
    ...options,
  });
};

/**
 * @query
 * @description Tìm coin CoinGecko cho các ký hiệu chưa có trong danh mục (màn nhập file). Gọi lần
 * lượt nên có thể mất vài giây; lỗi từng ký hiệu => null (người dùng tự chọn coin)
 */
export const useTimCoinTheoKyHieu = ({
  params,
  options,
}: IQueryParams<string[]> & { params: string[] }): UseQueryResult<
  Record<string, IKetQuaTimCoin | null>
> => {
  const dsKyHieu = [...params].sort();
  return useQuery({
    queryKey: [timCoinTheoKyHieuKey, dsKyHieu.join(',')],
    queryFn: () => timCoinTheoKyHieu(dsKyHieu),
    enabled: dsKyHieu.length > 0,
    retry: false,
    ...options,
  });
};

/**
 * @query
 * @description Danh sách coin theo dõi (SQLite), theo thứ tự người dùng xếp
 */
export const useGetCoinTheoDoi = ({ options }: IQueryParams = {}): UseQueryResult<
  ICoinTheoDoi[]
> => {
  return useQuery({
    queryKey: [getCoinTheoDoiKey],
    queryFn: getCoinTheoDoi,
    ...options,
  });
};

/**
 * @query
 * @description Giá các coin theo dõi (CoinGecko, 1 lần gọi cho cả danh sách). Khoá theo danh sách mã
 * đã sắp xếp: đổi thứ tự không gọi lại, thêm / bỏ coin mới gọi lại. Giữ THOI_GIAN_GIA_CU
 */
export const useGiaCoinTheoDoi = ({
  params,
  options,
}: IQueryParams<string[]> & { params: string[] }): UseQueryResult<
  Record<string, IGiaCoinTheoDoi>
> => {
  const dsMa = [...params].sort();
  return useQuery({
    queryKey: [layGiaCoinTheoDoiKey, dsMa.join(',')],
    queryFn: () => layGiaCoinTheoDoi(dsMa),
    enabled: dsMa.length > 0,
    staleTime: THOI_GIAN_GIA_CU,
    gcTime: THOI_GIAN_GIA_CU,
    retry: false,
    ...options,
  });
};
