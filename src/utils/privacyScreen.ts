import { NativeModules, Platform, Settings } from 'react-native';
import { CHE_NOI_DUNG } from 'src/constants/asyncStorageKeys';

/**
 * Che nội dung app ở danh sách app đang mở. Lưu ở nơi native đọc được:
 * - iOS: Settings (UserDefaults), ios/MyAppMyLife/SceneDelegate.swift phủ lớp che khi app không active
 * - Android: module PrivacyScreen (SharedPreferences), áp dụng ở MainActivity + ngay khi đổi
 */
const PrivacyScreenNative = NativeModules.PrivacyScreen as
  | { isEnabled: () => boolean; setEnabled: (enabled: boolean) => void }
  | undefined;

export const getCheNoiDung = (): boolean => {
  try {
    const value =
      Platform.OS === 'ios' ? Settings.get(CHE_NOI_DUNG) : PrivacyScreenNative?.isEnabled();
    return value === true || value === 1;
  } catch {
    return false;
  }
};

export const saveCheNoiDung = (enabled: boolean) => {
  if (Platform.OS === 'ios') {
    Settings.set({ [CHE_NOI_DUNG]: enabled });
  } else {
    PrivacyScreenNative?.setEnabled(enabled);
  }
};
