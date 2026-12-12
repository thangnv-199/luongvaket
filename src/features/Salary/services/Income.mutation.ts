import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  getDanhSachThuNhapKhacKey,
  getThuNhapKhacKey,
  luuThuNhapKhac,
  xoaThuNhapKhac,
} from './Income.api';

export const lamMoiThuNhapKhac = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachThuNhapKhacKey] });
  queryClient.invalidateQueries({ queryKey: [getThuNhapKhacKey] });
};

/**
 * @mutation
 * @description Thêm/sửa thu nhập ngoài lương. Lỗi SQLite không qua interceptor axios nên tự hiện
 * Toast
 */
export const useLuuThuNhapKhac = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuThuNhapKhac,
    onSuccess: () => lamMoiThuNhapKhac(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được thu nhập', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Xoá thu nhập ngoài lương
 */
export const useXoaThuNhapKhac = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaThuNhapKhac,
    onSuccess: () => lamMoiThuNhapKhac(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được thu nhập', text2: String(error) });
    },
  });
};
