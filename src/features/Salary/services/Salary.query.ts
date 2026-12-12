import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import {
  getDanhSachMucLuong,
  getDanhSachMucLuongKey,
  getDanhSachNoiLamViec,
  getDanhSachNoiLamViecKey,
  getMucLuong,
  getMucLuongKey,
  getNoiLamViec,
  getNoiLamViecKey,
} from './Salary.api';
import { IMucLuong, INoiLamViec } from './Salary.type';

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

/**
 * @query
 * @description Toàn bộ mức lương (SQLite), mới nhất trước. Lọc theo vị trí ở utils
 */
export const useGetDanhSachMucLuong = ({ options }: IQueryParams<undefined> = {}): UseQueryResult<
  IMucLuong[]
> => {
  return useQuery({
    queryKey: [getDanhSachMucLuongKey],
    queryFn: getDanhSachMucLuong,
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 mức lương. Không truyền id (thêm mới) thì không chạy
 */
export const useGetMucLuong = ({
  params,
  options,
}: IQueryParams<number | undefined> = {}): UseQueryResult<IMucLuong | null> => {
  return useQuery({
    queryKey: [getMucLuongKey, params],
    queryFn: () => getMucLuong(params!),
    enabled: !!params,
    ...options,
  });
};
