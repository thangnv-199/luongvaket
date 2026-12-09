import { UseInfiniteQueryOptions, UseQueryOptions } from '@tanstack/react-query';
import { EROLES } from './enums';

/** Tham số chung của mọi hook query: useGetXxx({ params, options }) */
export interface IQueryParams<TParams = any, TOptions = Partial<UseQueryOptions<any, any, any>>> {
  params?: TParams;
  options?: TOptions;
}

/** Tham số của hook infinite query */
export type IInfiniteQueryParams<TParams = any> = IQueryParams<
  TParams,
  Partial<UseInfiniteQueryOptions<any, any, any, any, any>>
>;

/** Envelope response (POST/PUT/DELETE trả nguyên envelope). TODO: chỉnh theo backend */
export interface IResponse<T = any> {
  code: string;
  data: T;
  message: string;
}

/** Dữ liệu phân trang. TODO: chỉnh theo backend */
export interface IPagination<T> {
  pageIndex: number;
  pageSize: number;
  records: T[];
  totalPages: number;
  totalRecords: number;
}

/** Filter phân trang chung, filter của feature extends interface này */
export interface IBaseFilter {
  pageIndex?: number;
  pageSize?: number;
  sortBy?: string;
  orderBy?: 1 | -1;
}

export interface IBaseModalRef {
  open: () => void;
  close: () => void;
}

/** Thông tin người dùng đăng nhập. TODO: chỉnh theo backend */
export interface IUser {
  id: number;
  hoTen: string;
  tenDangNhap: string;
  email?: string;
  soDienThoai?: string;
  anhDaiDien?: string;
  vaiTro?: EROLES;
}
