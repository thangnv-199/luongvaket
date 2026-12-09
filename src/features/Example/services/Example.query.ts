import {
  InfiniteData,
  useInfiniteQuery,
  UseInfiniteQueryOptions,
  UseInfiniteQueryResult,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { PAGE_SIZE } from 'src/constants';
import { IInfiniteQueryParams, IPagination, IQueryParams } from 'src/services/types';
import {
  getExampleDetail,
  getExampleDetailKey,
  getExampleList,
  getExampleListKey,
} from './Example.api';
import { IExample, IExampleFilter } from './Example.type';

/**
 * @query
 * @description Danh sách ví dụ (cuộn vô hạn)
 */
export const useGetExampleList = ({
  params,
  options,
}: IInfiniteQueryParams<IExampleFilter> = {}): UseInfiniteQueryResult<
  InfiniteData<IPagination<IExample>, number>
> => {
  const _options: UseInfiniteQueryOptions<
    IPagination<IExample>,
    any,
    InfiniteData<IPagination<IExample>, number>,
    any,
    number
  > = {
    queryKey: [getExampleListKey, params],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getExampleList({ pageSize: PAGE_SIZE, ...params, pageIndex: pageParam }),
    getNextPageParam: (lastPage) => {
      if (!lastPage || lastPage.pageIndex * lastPage.pageSize >= lastPage.totalRecords) {
        return undefined;
      }
      return lastPage.pageIndex + 1;
    },
    ...options,
  };

  return useInfiniteQuery(_options);
};

/**
 * @query
 * @description Chi tiết ví dụ. Chỉ gọi khi có params (enabled: !!params)
 */
export const useGetExampleDetail = ({
  params,
  options,
}: IQueryParams<IExample['id']> = {}): UseQueryResult<IExample> => {
  const _options: UseQueryOptions<IExample, any, any> = {
    queryKey: [getExampleDetailKey, params],
    queryFn: () => getExampleDetail(params as IExample['id']),
    enabled: !!params,
    ...options,
  };

  return useQuery(_options);
};
