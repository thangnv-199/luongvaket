import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { getThongTinCaNhanKey, luuThongTinCaNhan } from './Account.api';

/**
 * @mutation
 * @description Lưu thông tin cá nhân, thành công thì làm mới dữ liệu.
 * Lỗi SQLite không qua interceptor axios nên tự hiện Toast.
 */
export const useLuuThongTinCaNhan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuThongTinCaNhan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [getThongTinCaNhanKey] });
    },
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được thông tin', text2: String(error) });
    },
  });
};
