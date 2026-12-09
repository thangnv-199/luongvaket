import { NativeModules, Platform, Settings } from 'react-native';
import type { ThemeMode } from 'src/configs/theme';
import { THEME_MODE } from 'src/constants/asyncStorageKeys';

/**
 * Lưu chế độ giao diện ở nơi native đọc được để áp dụng ngay khi mở app (không nháy sáng):
 * - iOS: Settings (UserDefaults), đọc ở ios/MyAppMyLife/SceneDelegate.swift
 * - Android: module ThemeMode (SharedPreferences), áp dụng ở MainApplication.kt
 * Đọc đồng bộ nên giá trị có ngay ở lần render đầu.
 */
const ThemeModeNative = NativeModules.ThemeMode as
  | { getThemeMode: () => string; setThemeMode: (mode: ThemeMode) => void }
  | undefined;

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === 'light' || value === 'dark' || value === 'system';

export const getSavedThemeMode = (): ThemeMode => {
  try {
    const value =
      Platform.OS === 'ios' ? Settings.get(THEME_MODE) : ThemeModeNative?.getThemeMode();
    return isThemeMode(value) ? value : 'system';
  } catch {
    return 'system';
  }
};

export const saveThemeMode = (mode: ThemeMode) => {
  if (Platform.OS === 'ios') {
    Settings.set({ [THEME_MODE]: mode });
  } else {
    ThemeModeNative?.setThemeMode(mode);
  }
};
