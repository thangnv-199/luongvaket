import { useMutation, useQueryClient } from '@tanstack/react-query';
import tokenManager from 'src/utils/tokenManager';
import { login, logout } from './Login.api';

/**
 * @mutation
 * @description Đăng nhập: lưu token vào secure storage, xoá cache của phiên trước
 */
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: async (response) => {
      if (!response?.data?.accessToken) return;

      const _tokenManager = await tokenManager();
      await _tokenManager.setTokens(response.data);
      queryClient.clear();
    },
  });
};

/**
 * @mutation
 * @description Đăng xuất: xoá token + toàn bộ cache dù API lỗi hay không
 */
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSettled: async () => {
      const _tokenManager = await tokenManager();
      await _tokenManager.clearTokens();
      queryClient.clear();
    },
  });
};
