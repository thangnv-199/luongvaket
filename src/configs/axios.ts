import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
// TODO: tạm tắt đăng nhập, mở lại khi bật lại login
// import { Linking } from 'react-native';
import Toast from 'react-native-toast-message';
// import * as LINKING from 'src/configs/linking';
import { handleRefreshToken } from 'src/utils/refreshToken';
import tokenManager from 'src/utils/tokenManager';

export interface IOriginRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Các API không gắn token
const NO_AUTH_URLS = ['/login', '/refresh_token'];

const handleRequest = async (config: InternalAxiosRequestConfig) => {
  const _tokenManager = await tokenManager();
  const accessToken = _tokenManager.getAccessToken();

  if (accessToken && !NO_AUTH_URLS.some((url) => config.url?.includes(url))) {
    config.headers.Authorization = 'Bearer ' + accessToken;
  }

  // 404 coi là thành công (backend trả 404 khi không có dữ liệu)
  // TODO: bỏ nếu backend của dự án không theo quy ước này
  config.validateStatus = (status) => (status >= 200 && status < 300) || status === 404;

  return config;
};

/**
 * GET: trả thẳng response.data.data
 * POST/PUT/PATCH/DELETE: trả nguyên envelope response.data ({ code, message, data })
 * => kiểu trả về của hàm trong <Feature>.api.ts phải khớp quy ước này
 * TODO: chỉnh theo format response của backend (src/services/types.ts IResponse)
 */
const handleResponseSuccess = (response: AxiosResponse) => {
  if (response.config.method === 'get') return response?.data?.data;
  return response.data;
};

const handleResponseError = async (error: AxiosError<any>) => {
  const originalRequest = error.config as IOriginRequest | undefined;

  // 401: refresh token rồi gọi lại request, thất bại thì về màn đăng nhập
  if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
    try {
      return await handleRefreshToken(originalRequest);
    } catch (refreshError) {
      // TODO: tạm tắt đăng nhập, mở lại khi bật lại login
      // Linking.openURL(LINKING.LOGIN);
      return Promise.reject(refreshError);
    }
  }

  // Lỗi nghiệp vụ: hiển thị message từ server, feature không cần tự hiện lỗi chung
  // Không có response: mất mạng, timeout, bị chặn HTTP (cleartext)...
  const message = error.response
    ? error.response.data?.message
    : 'Không thể kết nối tới máy chủ, vui lòng kiểm tra kết nối mạng';
  if (message) {
    Toast.show({ type: 'error', text1: message });
  }

  return Promise.reject(error.response ?? error);
};

const axiosClient = axios.create({
  baseURL: process.env.SERVER_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60 * 1000,
});

axiosClient.interceptors.request.use(handleRequest);
axiosClient.interceptors.response.use(handleResponseSuccess, handleResponseError);

export default axiosClient;
