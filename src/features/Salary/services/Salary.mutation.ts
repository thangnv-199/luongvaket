import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { lamMoiMocTuThem } from './Career.mutation';
import { lamMoiThuNhapKhac } from './Income.mutation';
import { lamMoiQuaTrinhDong } from './SocialInsurance.mutation';
import {
  getDanhSachMucLuongKey,
  getDanhSachNoiLamViecKey,
  getMucLuongKey,
  getNoiLamViecKey,
  luuMucLuong,
  luuNoiLamViec,
  xoaMucLuong,
  xoaNoiLamViec,
} from './Salary.api';

const lamMoiNoiLamViec = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachNoiLamViecKey] });
  queryClient.invalidateQueries({ queryKey: [getNoiLamViecKey] });
};

const lamMoiMucLuong = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachMucLuongKey] });
  queryClient.invalidateQueries({ queryKey: [getMucLuongKey] });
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
 * @description Xoá nơi làm việc (kèm các mức lương, thưởng/khác của vị trí đó, bỏ liên kết ở quá
 * trình đóng BHXH)
 */
export const useXoaNoiLamViec = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaNoiLamViec,
    onSuccess: () => {
      lamMoiNoiLamViec(queryClient);
      lamMoiMucLuong(queryClient);
      lamMoiQuaTrinhDong(queryClient);
      lamMoiThuNhapKhac(queryClient);
      lamMoiMocTuThem(queryClient);
    },
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được nơi làm việc', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Thêm/sửa mức lương
 */
export const useLuuMucLuong = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: luuMucLuong,
    onSuccess: () => lamMoiMucLuong(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không lưu được mức lương', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Xoá mức lương
 */
export const useXoaMucLuong = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaMucLuong,
    onSuccess: () => lamMoiMucLuong(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không xoá được mức lương', text2: String(error) });
    },
  });
};
