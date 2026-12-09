import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { IQueryParams } from 'src/services/types';
import { getThongTinCaNhan, getThongTinCaNhanKey } from './Account.api';
import { IThongTinCaNhan } from './Account.type';

/**
 * @query
 * @description Thông tin cá nhân (SQLite). data = null nếu chưa nhập
 */
export const useGetThongTinCaNhan = ({
  options,
}: IQueryParams<undefined> = {}): UseQueryResult<IThongTinCaNhan | null> => {
  return useQuery({
    queryKey: [getThongTinCaNhanKey],
    queryFn: getThongTinCaNhan,
    ...options,
  });
};
