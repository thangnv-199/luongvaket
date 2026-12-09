import AsyncStorage from '@react-native-async-storage/async-storage';

/** Lưu dữ liệu KHÔNG nhạy cảm (cài đặt giao diện, cache nhẹ...) */
const asyncStorage = {
  get: async <T = any>(key: string): Promise<T | undefined> => {
    const item = await AsyncStorage.getItem(key);
    return item !== null ? JSON.parse(item) : undefined;
  },

  set: async (key: string, value: any) => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  remove: async (key: string) => {
    await AsyncStorage.removeItem(key);
  },

  clear: async () => {
    await AsyncStorage.clear();
  },
};

export default asyncStorage;
