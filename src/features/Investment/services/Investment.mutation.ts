import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  boCoinTheoDoi,
  doiThuTuCoinTheoDoi,
  getCoinTheoDoiKey,
  getDanhSachGiaoDichKey,
  getGiaMoiNhatKey,
  getGiaoDichKey,
  luuGiaoDich,
  getSanPhamThemKey,
  nhapGiaTay,
  themCoinTheoDoi,
  themSanPham,
  xoaGiaoDich,
} from './Investment.api';
import { getLanNhapGanNhatKey, getLenhDaNhapKey, hoanTacLanNhap, nhapGiaoDich } from './Import.api';
import { ELOAI_TAI_SAN } from './Investment.enum';
import { capNhatGiaKey } from './Investment.query';

export const lamMoiGiaoDich = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [getDanhSachGiaoDichKey] });
  queryClient.invalidateQueries({ queryKey: [getGiaoDichKey] });
  queryClient.invalidateQueries({ queryKey: [getLenhDaNhapKey] });
  queryClient.invalidateQueries({ queryKey: [getLanNhapGanNhatKey] });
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
 * @description Nhập giao dịch từ file của sàn (tiền số): thêm coin mới => lấy lại giá tiền số
 */
export const useNhapGiaoDich = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: nhapGiaoDich,
    onSuccess: (_, { dsCoinMoi }) => {
      lamMoiGiaoDich(queryClient);
      if (dsCoinMoi.length) {
        queryClient.invalidateQueries({ queryKey: [getSanPhamThemKey, ELOAI_TAI_SAN.TIEN_SO] });
        queryClient.invalidateQueries({ queryKey: [capNhatGiaKey, ELOAI_TAI_SAN.TIEN_SO] });
      }
    },
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không nhập được giao dịch', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Hoàn tác 1 lần nhập file (xoá các giao dịch của lần đó)
 */
export const useHoanTacLanNhap = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hoanTacLanNhap,
    onSuccess: () => lamMoiGiaoDich(queryClient),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không hoàn tác được', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Thêm coin vào danh sách theo dõi
 */
export const useThemCoinTheoDoi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: themCoinTheoDoi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [getCoinTheoDoiKey] }),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không thêm được vào theo dõi', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Bỏ coin khỏi danh sách theo dõi
 */
export const useBoCoinTheoDoi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: boCoinTheoDoi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [getCoinTheoDoiKey] }),
    onError: (error) => {
      Toast.show({ type: 'error', text1: 'Không bỏ theo dõi được', text2: String(error) });
    },
  });
};

/**
 * @mutation
 * @description Đổi chỗ 1 coin theo dõi lên / xuống 1 bậc
 */
export const useDoiThuTuCoinTheoDoi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: doiThuTuCoinTheoDoi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [getCoinTheoDoiKey] }),
  });
};
