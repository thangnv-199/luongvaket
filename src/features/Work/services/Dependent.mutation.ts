import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  getDanhSachNguoiPhuThuocKey,
  getNguoiPhuThuocKey,
  luuNguoiPhuThuoc,
  xoaNguoiPhuThuoc,
} from './Dependent.api';

export const lamMoiNguoiPhuThuoc = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachNguoiPhuThuocKey] });
  queryClient.invalidateQueries({ queryKey: [getNguoiPhuThuocKey] });
};

/**
 * @mutation
 * @description Thêm/sửa người phụ thuộc. Lỗi SQLite không qua interceptor axios nên tự hiện Toast
 */
export const useLuuNguoiPhuThuoc = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuNguoiPhuThuoc,
    onSuccess: () => lamMoiNguoiPhuThuoc(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được người phụ thuộc', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Xoá người phụ thuộc
 */
export const useXoaNguoiPhuThuoc = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaNguoiPhuThuoc,
    onSuccess: () => lamMoiNguoiPhuThuoc(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được người phụ thuộc', text2: String(error) });
    },
  });
};
