import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  getDanhSachGiaoDichKey,
  getGiaMoiNhatKey,
  getGiaoDichKey,
  luuGiaoDich,
  nhapGiaTay,
  xoaGiaoDich,
} from './Investment.api';

export const lamMoiGiaoDich = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachGiaoDichKey] });
  queryClient.invalidateQueries({ queryKey: [getGiaoDichKey] });
};

/**
 * @mutation
 * @description Thêm/sửa giao dịch mua/bán. Lỗi SQLite không qua interceptor axios nên tự hiện Toast
 */
export const useLuuGiaoDich = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuGiaoDich,
    onSuccess: () => lamMoiGiaoDich(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được giao dịch', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Xoá giao dịch
 */
export const useXoaGiaoDich = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaGiaoDich,
    onSuccess: () => lamMoiGiaoDich(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được giao dịch', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Nhập giá tay cho 1 sản phẩm
 */
export const useNhapGiaTay = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: nhapGiaTay,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [getGiaMoiNhatKey] }),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được giá', text2: String(error) });
    },
  });
};
