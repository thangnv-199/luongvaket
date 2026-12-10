import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import {
  getDanhSachNguoiPhuThuoc,
  getDanhSachNguoiPhuThuocKey,
  getNguoiPhuThuoc,
  getNguoiPhuThuocKey,
} from './Dependent.api';
import { INguoiPhuThuoc } from './Dependent.type';

/**
 * @query
 * @description Toàn bộ người phụ thuộc (SQLite): đang giảm trừ trước
 */
export const useGetDanhSachNguoiPhuThuoc = ({
  options,
}: IQueryParams<undefined> = {}): UseQueryResult<INguoiPhuThuoc[]> => {
  return useQuery({
    queryKey: [getDanhSachNguoiPhuThuocKey],
    queryFn: getDanhSachNguoiPhuThuoc,
    ...options,
  });
};

/**
 * @query
 * @description Chi tiết 1 người phụ thuộc. Không truyền id (thêm mới) thì không chạy
 */
export const useGetNguoiPhuThuoc = ({
  params,
  options,
}: IQueryParams<number | undefined> = {}): UseQueryResult<INguoiPhuThuoc | null> => {
  return useQuery({
    queryKey: [getNguoiPhuThuocKey, params],
    queryFn: () => getNguoiPhuThuoc(params!),
    enabled: !!params,
    ...options,
  });
};
