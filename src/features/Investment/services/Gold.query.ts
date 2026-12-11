import { useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import {
  capNhatGiaTheGioi,
  capNhatGiaTheGioiKey,
  capNhatGiaVang,
  capNhatGiaVangKey,
  getDanhSachGiaoDich,
  getDanhSachGiaoDichKey,
  getGiaMoiNhat,
  getGiaMoiNhatKey,
  getGiaoDich,
  getGiaoDichKey,
} from './Gold.api';
import { ELOAI_TAI_SAN, THOI_GIAN_GIA_CU } from './Gold.enum';
import { IGiaoDichDauTu, IGiaTaiSan } from './Gold.type';

/**
 * @query
 * @description Toàn bộ giao dịch của 1 loại tài sản (SQLite), mới nhất trước
 */
export const useGetDanhSachGiaoDich = ({
  params = ELOAI_TAI_SAN.VANG,
  options,
}: IQueryParams<ELOAI_TAI_SAN> = {}): UseQueryResult<IGiaoDichDauTu[]> => {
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
 * @description Giá mới nhất đã lưu của từng sản phẩm (SQLite, có cả khi mất mạng)
 */
export const useGetGiaMoiNhat = ({
  params = ELOAI_TAI_SAN.VANG,
  options,
}: IQueryParams<ELOAI_TAI_SAN> = {}): UseQueryResult<IGiaTaiSan[]> => {
  return useQuery({
    queryKey: [getGiaMoiNhatKey, params],
    queryFn: () => getGiaMoiNhat(params),
    ...options,
  });
};

/**
 * @query
 * @description Lấy giá vàng PNJ rồi lưu SQLite (data = thời điểm lấy). Khác mặc định của app
 * (staleTime Infinity): coi là cũ sau THOI_GIAN_GIA_CU để vào màn lại thì tự lấy giá mới
 */
export const useCapNhatGiaVang = ({ options }: IQueryParams<undefined> = {}) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [capNhatGiaVangKey],
    queryFn: async () => {
      const luc = await capNhatGiaVang();
      queryClient.invalidateQueries({ queryKey: [getGiaMoiNhatKey] });
      return luc;
    },
    staleTime: THOI_GIAN_GIA_CU,
    retry: 1,
    ...options,
  });
};

/**
 * @query
 * @description Lấy giá vàng thế giới + tỷ giá USD rồi lưu SQLite (data = thời điểm lấy), cũ sau
 * THOI_GIAN_GIA_CU như useCapNhatGiaVang
 */
export const useCapNhatGiaTheGioi = ({ options }: IQueryParams<undefined> = {}) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [capNhatGiaTheGioiKey],
    queryFn: async () => {
      const luc = await capNhatGiaTheGioi();
      queryClient.invalidateQueries({ queryKey: [getGiaMoiNhatKey] });
      return luc;
    },
    staleTime: THOI_GIAN_GIA_CU,
    retry: 1,
    ...options,
  });
};
