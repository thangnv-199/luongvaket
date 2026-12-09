import axiosClient from 'src/configs/axios';
import { IPagination, IResponse } from 'src/services/types';
import { stringtifyQuery } from 'src/utils';
import { ICreateExamplePayload, IExample, IExampleFilter } from './Example.type';

/**
 * Quy ước:
 * - Mỗi hàm 1 comment tiếng Việt mô tả API
 * - Hàm dùng cho query có hằng query key `<tenHam>Key` đặt ngay trên
 * - GET trả thẳng data (Promise<T>), POST/PUT/DELETE trả envelope (Promise<IResponse<T>>)
 * TODO: thay endpoint thật
 */

//Danh sách ví dụ (phân trang)
export const getExampleListKey = 'getExampleList';
export const getExampleList = (params: IExampleFilter): Promise<IPagination<IExample>> => {
  const url = `/v1/example/filter?${stringtifyQuery(params)}`;
  return axiosClient.get(url);
};

//Chi tiết ví dụ
export const getExampleDetailKey = 'getExampleDetail';
export const getExampleDetail = (id: IExample['id']): Promise<IExample> => {
  const url = `/v1/example/detail/${encodeURIComponent(id)}`;
  return axiosClient.get(url);
};

//Tạo mới ví dụ
export const createExample = (payload: ICreateExamplePayload): Promise<IResponse<IExample>> => {
  const url = '/v1/example/create';
  return axiosClient.post(url, payload);
};

//Xoá ví dụ
export const deleteExample = (id: IExample['id']): Promise<IResponse<boolean>> => {
  const url = `/v1/example/delete/${encodeURIComponent(id)}`;
  return axiosClient.delete(url);
};
