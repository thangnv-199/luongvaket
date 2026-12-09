import axios from 'axios';
import DeviceInfo from 'react-native-device-info';
import axiosClient, { IOriginRequest } from 'src/configs/axios';
import tokenManager from './tokenManager';

/**
 * Refresh token khi gặp 401. Nhiều request 401 cùng lúc chỉ gọi refresh 1 lần,
 * các request còn lại xếp hàng chờ token mới rồi gọi lại.
 * Thất bại => xoá token và throw (axios interceptor điều hướng về màn đăng nhập).
 */
let isRefreshing = false;
let failedQueue: { resolve: (token: string) => void; reject: (error: unknown) => void }[] = [];

const processQueue = (error: unknown, token?: string) => {
  failedQueue.forEach((prom) => (error || !token ? prom.reject(error) : prom.resolve(token)));
  failedQueue = [];
};

const retryWithToken = (request: IOriginRequest, token: string) => {
  request.headers.Authorization = 'Bearer ' + token;
  return axiosClient(request);
};

export const handleRefreshToken = async (originalRequest: IOriginRequest) => {
  if (isRefreshing) {
    const token = await new Promise<string>((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
    return retryWithToken(originalRequest, token);
  }

  originalRequest._retry = true;
  isRefreshing = true;

  const _tokenManager = await tokenManager();

  try {
    const refreshToken = _tokenManager.getRefreshToken();
    if (!refreshToken) throw new Error('Missing refresh token');

    // TODO: endpoint + payload + format response refresh token thật của backend
    const { data } = await axios.post(`${process.env.SERVER_URL}/v1/auth/user/refresh_token`, {
      refreshToken,
      deviceId: DeviceInfo.getUniqueIdSync(),
    });

    const tokens = data?.data;
    if (!tokens?.accessToken) throw new Error('Refresh token expired');

    await _tokenManager.setTokens({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken ?? refreshToken,
    });

    processQueue(null, tokens.accessToken);
    return retryWithToken(originalRequest, tokens.accessToken);
  } catch (error) {
    await _tokenManager.clearTokens();
    processQueue(error);
    throw error;
  } finally {
    isRefreshing = false;
  }
};
