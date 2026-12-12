import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  getDanhSachMucDongKey,
  getDanhSachQuaTrinhDongKey,
  getMucDongKey,
  getQuaTrinhDongKey,
  getThongTinBhxhKey,
  luuMucDong,
  luuQuaTrinhDong,
  luuThongTinBhxh,
  xoaMucDong,
  xoaQuaTrinhDong,
} from './SocialInsurance.api';

/** Làm mới quá trình đóng (dùng cả ở Salary.mutation khi xoá nơi làm việc) */
export const lamMoiQuaTrinhDong = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachQuaTrinhDongKey] });
  queryClient.invalidateQueries({ queryKey: [getQuaTrinhDongKey] });
};

const lamMoiMucDong = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachMucDongKey] });
  queryClient.invalidateQueries({ queryKey: [getMucDongKey] });
};

/**
 * @mutation
 * @description Lưu thông tin sổ BHXH / thẻ BHYT. Lỗi SQLite không qua interceptor axios nên tự
 * hiện Toast
 */
export const useLuuThongTinBhxh = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuThongTinBhxh,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [getThongTinBhxhKey] }),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được thông tin BHXH', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Thêm/sửa giai đoạn đóng BHXH
 */
export const useLuuQuaTrinhDong = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuQuaTrinhDong,
    onSuccess: () => {
      lamMoiQuaTrinhDong(queryClient);
      lamMoiMucDong(queryClient); // thêm mới có thể kèm mức đóng đầu tiên
    },
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được quá trình đóng', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Xoá giai đoạn đóng BHXH (kèm các mức đóng)
 */
export const useXoaQuaTrinhDong = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaQuaTrinhDong,
    onSuccess: () => {
      lamMoiQuaTrinhDong(queryClient);
      lamMoiMucDong(queryClient);
    },
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được quá trình đóng', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Thêm/sửa mức lương đóng BHXH
 */
export const useLuuMucDong = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuMucDong,
    onSuccess: () => lamMoiMucDong(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được mức đóng', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Xoá mức lương đóng BHXH
 */
export const useXoaMucDong = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaMucDong,
    onSuccess: () => lamMoiMucDong(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được mức đóng', text2: String(error) });
    },
  });
};
