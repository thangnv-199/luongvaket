import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import {
  getDanhSachMocTuThem,
  getDanhSachMocTuThemKey,
  getMocTuThem,
  getMocTuThemKey,
} from './Career.api';
import { IMocTuThem } from './Career.type';

/**
 * @query
 * @description Toàn bộ mốc sự nghiệp tự thêm (SQLite), mới nhất trước
 */
export const useGetDanhSachMocTuThem = ({ options }: IQueryParams<undefined> = {}): UseQueryResult<
  IMocTuThem[]
> => {
  return useQuery({
    queryKey: [getDanhSachMocTuThemKey],
    queryFn: getDanhSachMocTuThem,
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 mốc tự thêm. Không truyền id (thêm mới) thì không chạy
 */
export const useGetMocTuThem = ({
  params,
  options,
}: IQueryParams<number | undefined> = {}): UseQueryResult<IMocTuThem | null> => {
  return useQuery({
    queryKey: [getMocTuThemKey, params],
    queryFn: () => getMocTuThem(params!),
    enabled: !!params,
    ...options,
  });
};
