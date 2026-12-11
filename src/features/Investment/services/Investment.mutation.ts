import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  getDanhSachGiaoDichKey,
  getGiaMoiNhatKey,
  getGiaoDichKey,
  luuGiaoDich,
  getSanPhamThemKey,
  nhapGiaTay,
  themSanPham,
  xoaGiaoDich,
  xoaSanPham,
} from './Investment.api';
import { capNhatGiaKey } from './Investment.query';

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

/**
 * @mutation
 * @description Thêm sản phẩm tự thêm (tiền số: coin) rồi lấy lại giá để có giá coin mới
 */
export const useThemSanPham = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: themSanPham,
    onSuccess: (_, { loaiTaiSan }) => {
      queryClient.invalidateQueries({ queryKey: [getSanPhamThemKey, loaiTaiSan] });
      queryClient.invalidateQueries({ queryKey: [capNhatGiaKey, loaiTaiSan] });
    },
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không thêm được', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Bỏ sản phẩm tự thêm
 */
export const useXoaSanPham = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: xoaSanPham,
    onSuccess: (_, { loaiTaiSan }) =>
      queryClient.invalidateQueries({ queryKey: [getSanPhamThemKey, loaiTaiSan] }),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không bỏ được', text2: String(error) });
    },
  });
};
