import * as Keychain from 'react-native-keychain';

/**
 * Lưu dữ liệu nhạy cảm (token, thông tin đăng nhập) vào Keychain (iOS) / Keystore (Android).
 * Mỗi key là 1 service riêng của react-native-keychain.
 */
const secureStorage = {
  get: async <T = any>(key: string): Promise<T | null> => {
    const credentials = await Keychain.getGenericPassword({ service: key });
    if (!credentials) return null;

    return credentials.password ? JSON.parse(credentials.password) : null;
  },

  set: async (key: string, value: any) => {
    await Keychain.setGenericPassword(key, JSON.stringify(value), {
      service: key,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY, //iOS only
    });
  },

  remove: async (key: string) => {
    await Keychain.resetGenericPassword({ service: key });
  },
};

export default secureStorage;
