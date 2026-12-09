import axios, { AxiosError, AxiosResponse } from 'axios';
import Toast from 'react-native-toast-message';

/** Mọi method trả thẳng body (response.data) => kiểu trả về của hàm trong <Feature>.api.ts là kiểu body */
const handleResponseSuccess = (response: AxiosResponse) => response.data;

const handleResponseError = async (error: AxiosError<any>) => {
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

// Không có backend riêng: không đặt baseURL, gọi API bên thứ 3 bằng URL đầy đủ
const axiosClient = axios.create({
  headers: { 'Content-Type': 'application/json' },
  timeout: 60 * 1000,
});

axiosClient.interceptors.response.use(handleResponseSuccess, handleResponseError);

export default axiosClient;
