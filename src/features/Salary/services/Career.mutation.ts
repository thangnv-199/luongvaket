import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { getDanhSachMocTuThemKey, getMocTuThemKey, luuMocTuThem, xoaMocTuThem } from './Career.api';

export const lamMoiMocTuThem = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachMocTuThemKey] });
  queryClient.invalidateQueries({ queryKey: [getMocTuThemKey] });
};

/**
 * @mutation
 * @description Thêm/sửa mốc sự nghiệp tự thêm. Lỗi SQLite không qua interceptor axios nên tự hiện
 * Toast
 */
export const useLuuMocTuThem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuMocTuThem,
    onSuccess: () => lamMoiMocTuThem(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được mốc', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Xoá mốc sự nghiệp tự thêm
 */
export const useXoaMocTuThem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaMocTuThem,
    onSuccess: () => lamMoiMocTuThem(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được mốc', text2: String(error) });
    },
  });
};
