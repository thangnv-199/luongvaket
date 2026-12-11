import { useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import { capNhatGiaVang } from './Gold.api';
import {
  capNhatGiaTheGioi,
  capNhatGiaTheGioiKey,
  getDanhSachGiaoDich,
  getDanhSachGiaoDichKey,
  getGiaMoiNhat,
  getGiaMoiNhatKey,
  getGiaoDich,
  getGiaoDichKey,
} from './Investment.api';
import { ELOAI_TAI_SAN, THOI_GIAN_GIA_CU, TLoaiDauTu } from './Investment.enum';
import { IGiaoDichDauTu, IGiaTaiSan } from './Investment.type';
import { capNhatGiaBac } from './Silver.api';

/** Hàm lấy giá tự động (lưu SQLite, trả thời điểm lấy) theo loại tài sản */
const CAP_NHAT_GIA: Record<TLoaiDauTu, () => Promise<string>> = {
  [ELOAI_TAI_SAN.VANG]: capNhatGiaVang,
  [ELOAI_TAI_SAN.BAC]: capNhatGiaBac,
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
 * @description Lấy giá tự động của 1 loại tài sản (vàng: PNJ, bạc: Phú Quý) rồi lưu SQLite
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
