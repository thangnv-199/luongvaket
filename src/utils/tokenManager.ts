import { SECURE_STORAGE_KEYS } from 'src/constants';
import secureStorage from './secureStorage';

/**
 * Đọc/ghi access token + refresh token trong secure storage.
 * const _tokenManager = await tokenManager(); _tokenManager.getAccessToken();
 */
const tokenManager = async () => {
  let accessToken = await secureStorage.get<string>(SECURE_STORAGE_KEYS.ACCESS_TOKEN);
  let refreshToken = await secureStorage.get<string>(SECURE_STORAGE_KEYS.REFRESH_TOKEN);

  return {
    getAccessToken: () => accessToken,
    getRefreshToken: () => refreshToken,

    setAccessToken: async (token: string) => {
      accessToken = token;
      await secureStorage.set(SECURE_STORAGE_KEYS.ACCESS_TOKEN, token);
    },

    setRefreshToken: async (token: string) => {
      refreshToken = token;
      await secureStorage.set(SECURE_STORAGE_KEYS.REFRESH_TOKEN, token);
    },

    setTokens: async (tokens: { accessToken: string; refreshToken: string }) => {
      accessToken = tokens.accessToken;
      refreshToken = tokens.refreshToken;
      await secureStorage.set(SECURE_STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken);
      await secureStorage.set(SECURE_STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
    },

    clearTokens: async () => {
      accessToken = null;
      refreshToken = null;
      await secureStorage.remove(SECURE_STORAGE_KEYS.ACCESS_TOKEN);
      await secureStorage.remove(SECURE_STORAGE_KEYS.REFRESH_TOKEN);
    },
  };
};

export default tokenManager;
