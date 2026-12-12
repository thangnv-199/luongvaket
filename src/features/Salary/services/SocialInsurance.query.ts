import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import {
  getDanhSachMucDong,
  getDanhSachMucDongKey,
  getDanhSachQuaTrinhDong,
  getDanhSachQuaTrinhDongKey,
  getQuaTrinhDong,
  getMucDong,
  getMucDongKey,
  getQuaTrinhDongKey,
  getThongTinBhxh,
  getThongTinBhxhKey,
} from './SocialInsurance.api';
import { IMucDongBhxh, IQuaTrinhDongBhxh, IThongTinBhxh } from './SocialInsurance.type';

/**
 * @query
 * @description Thông tin sổ BHXH / thẻ BHYT (SQLite). data = null nếu chưa nhập
 */
export const useGetThongTinBhxh = ({
  options,
}: IQueryParams<undefined> = {}): UseQueryResult<IThongTinBhxh | null> => {
  return useQuery({
    queryKey: [getThongTinBhxhKey],
    queryFn: getThongTinBhxh,
    ...options,
  });
};

/**
 * @query
 * @description Toàn bộ quá trình đóng BHXH (SQLite), mới nhất trước
 */
export const useGetDanhSachQuaTrinhDong = ({
  options,
}: IQueryParams<undefined> = {}): UseQueryResult<IQuaTrinhDongBhxh[]> => {
  return useQuery({
    queryKey: [getDanhSachQuaTrinhDongKey],
    queryFn: getDanhSachQuaTrinhDong,
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 giai đoạn đóng. Không truyền id (thêm mới) thì không chạy
 */
export const useGetQuaTrinhDong = ({
  params,
  options,
}: IQueryParams<number | undefined> = {}): UseQueryResult<IQuaTrinhDongBhxh | null> => {
  return useQuery({
    queryKey: [getQuaTrinhDongKey, params],
    queryFn: () => getQuaTrinhDong(params!),
    enabled: !!params,
    ...options,
  });
};

/**
 * @query
 * @description Toàn bộ mức lương đóng BHXH (SQLite), mới nhất trước. Lọc theo giai đoạn ở utils
 */
export const useGetDanhSachMucDong = ({ options }: IQueryParams<undefined> = {}): UseQueryResult<
  IMucDongBhxh[]
> => {
  return useQuery({
    queryKey: [getDanhSachMucDongKey],
    queryFn: getDanhSachMucDong,
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 mức đóng. Không truyền id (thêm mới) thì không chạy
 */
export const useGetMucDong = ({
  params,
  options,
}: IQueryParams<number | undefined> = {}): UseQueryResult<IMucDongBhxh | null> => {
  return useQuery({
    queryKey: [getMucDongKey, params],
    queryFn: () => getMucDong(params!),
    enabled: !!params,
    ...options,
  });
};
