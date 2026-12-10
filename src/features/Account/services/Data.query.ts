import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import { getThongKeDuLieu, getThongKeDuLieuKey } from './Data.api';
import { IThongKeDuLieu } from './Data.type';

/**
 * @query
 * @description Thống kê số bản ghi + dung lượng dữ liệu trên máy (màn Quản lý dữ liệu)
 */
export const useGetThongKeDuLieu = ({
  options,
}: IQueryParams<undefined> = {}): UseQueryResult<IThongKeDuLieu> => {
  return useQuery({
    queryKey: [getThongKeDuLieuKey],
    queryFn: getThongKeDuLieu,
    ...options,
  });
};
