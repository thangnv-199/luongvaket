import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  getDanhSachNoiLamViecKey,
  getNoiLamViecKey,
  luuNoiLamViec,
  xoaNoiLamViec,
} from './Work.api';

const lamMoiNoiLamViec = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachNoiLamViecKey] });
  queryClient.invalidateQueries({ queryKey: [getNoiLamViecKey] });
};

/**
 * @mutation
 * @description Thêm/sửa nơi làm việc. Lỗi SQLite không qua interceptor axios nên tự hiện Toast
 */
export const useLuuNoiLamViec = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuNoiLamViec,
    onSuccess: () => lamMoiNoiLamViec(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được nơi làm việc', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Xoá nơi làm việc
 */
export const useXoaNoiLamViec = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaNoiLamViec,
    onSuccess: () => lamMoiNoiLamViec(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được nơi làm việc', text2: String(error) });
    },
  });
};
