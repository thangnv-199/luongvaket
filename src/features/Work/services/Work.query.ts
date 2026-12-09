import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import {
  getDanhSachNoiLamViec,
  getDanhSachNoiLamViecKey,
  getNoiLamViec,
  getNoiLamViecKey,
} from './Work.api';
import { INoiLamViec } from './Work.type';

/**
 * @query
 * @description Danh sách nơi làm việc (SQLite), mới nhất trước
 */
export const useGetDanhSachNoiLamViec = ({ options }: IQueryParams<undefined> = {}): UseQueryResult<
  INoiLamViec[]
> => {
  return useQuery({
    queryKey: [getDanhSachNoiLamViecKey],
    queryFn: getDanhSachNoiLamViec,
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 nơi làm việc. Không truyền id (thêm mới) thì không chạy
 */
export const useGetNoiLamViec = ({
  params,
  options,
}: IQueryParams<number | undefined> = {}): UseQueryResult<INoiLamViec | null> => {
  return useQuery({
    queryKey: [getNoiLamViecKey, params],
    queryFn: () => getNoiLamViec(params!),
    enabled: !!params,
    ...options,
  });
};
