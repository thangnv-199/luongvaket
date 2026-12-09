import axiosClient from 'src/configs/axios';
import { IResponse } from 'src/services/types';
import { ILoginPayload, ILoginResponse } from './Login.type';

//Đăng nhập
export const login = (payload: ILoginPayload): Promise<IResponse<ILoginResponse>> => {
  const url = '/v1/auth/user/login'; // TODO: endpoint thật
  return axiosClient.post(url, payload);
};

//Đăng xuất
export const logout = (): Promise<IResponse<boolean>> => {
  const url = '/v1/auth/user/logout'; // TODO: endpoint thật
  return axiosClient.post(url);
};
