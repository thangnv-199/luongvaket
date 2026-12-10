import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import {
  getDanhSachThuNhapKhac,
  getDanhSachThuNhapKhacKey,
  getThuNhapKhac,
  getThuNhapKhacKey,
} from './Income.api';
import { IThuNhapKhac } from './Income.type';

/**
 * @query
 * @description Toàn bộ thu nhập ngoài lương (SQLite), mới nhất trước
 */
export const useGetDanhSachThuNhapKhac = ({
  options,
}: IQueryParams<undefined> = {}): UseQueryResult<IThuNhapKhac[]> => {
  return useQuery({
    queryKey: [getDanhSachThuNhapKhacKey],
    queryFn: getDanhSachThuNhapKhac,
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 khoản thu nhập ngoài lương. Không truyền id (thêm mới) thì không chạy
 */
export const useGetThuNhapKhac = ({
  params,
  options,
}: IQueryParams<number | undefined> = {}): UseQueryResult<IThuNhapKhac | null> => {
  return useQuery({
    queryKey: [getThuNhapKhacKey, params],
    queryFn: () => getThuNhapKhac(params!),
    enabled: !!params,
    ...options,
  });
};
