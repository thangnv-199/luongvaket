import axiosClient from 'src/configs/axios';
import { IUser } from './types';

//Lấy thông tin người dùng đăng nhập
export const getUserInfoKey = 'getUserInfo';
export const getUserInfo = (): Promise<IUser> => {
  const url = '/v1/auth/user/info'; // TODO: endpoint thật
  return axiosClient.get(url);
};
