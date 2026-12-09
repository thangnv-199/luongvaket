import { useQuery, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import { getUserInfo, getUserInfoKey } from './api';
import { IQueryParams, IUser } from './types';

/**
 * @query
 * @description Lấy thông tin người dùng đăng nhập
 */
export const useGetUserInfo = ({ options }: IQueryParams = {}): UseQueryResult<IUser> => {
  const _options: UseQueryOptions<IUser, any, any> = {
    queryKey: [getUserInfoKey],
    queryFn: getUserInfo,
    ...options,
  };
  return useQuery(_options);
};
