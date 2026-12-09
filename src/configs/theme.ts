import { atom, useAtom, useAtomValue } from 'jotai';
import { Appearance, useColorScheme } from 'react-native';
import { useTheme } from 'styled-components/native';
import { getSavedThemeMode, saveThemeMode } from 'src/utils/themeModeStorage';
import * as COMMON_THEME from './theme.common';
import * as DARK_THEME from './theme.dark';
import * as LIGHT_THEME from './theme.light';

/**
 * Bảng màu cho chỗ cần giá trị màu trực tiếp (icon, tab bar, styled-components: props.theme.XXX).
 * Component gluestack-ui dùng className Tailwind (bg-primary, text-muted-foreground...),
 * token của Tailwind khai báo ở src/components/ui/gluestack-ui-provider/config.ts — đổi màu thì sửa CẢ 2 nơi
 * (cả light và dark).
 */
export type ColorKey = keyof typeof COMMON_THEME | keyof typeof LIGHT_THEME;
export type AppColors = Record<ColorKey, string>;

export const lightColors: AppColors = { ...COMMON_THEME, ...LIGHT_THEME };

// Khai báo kiểu AppColors để thiếu key trong theme.dark.ts là báo lỗi typecheck
export const darkColors: AppColors = { ...COMMON_THEME, ...DARK_THEME };

/** Màu theo theme đang dùng: const theme = useAppTheme(); theme.PRIMARY */
export const useAppTheme = () => useTheme() as AppColors;

/** Chế độ giao diện người dùng chọn. system = theo cài đặt của máy */
export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';

const themeModeBaseAtom = atom<ThemeMode>(getSavedThemeMode());

/**
 * @atom
 * @description Chế độ giao diện. Giá trị đầu đọc đồng bộ từ storage native (src/utils/themeModeStorage.ts)
 * nên lần render đầu đã đúng màu. Khi đổi: lưu lại + Appearance.setColorScheme để native
 * (nền cửa sổ, bàn phím, Alert...) đổi theo.
 */
export const themeModeAtom = atom(
  (get) => get(themeModeBaseAtom),
  (_get, set, mode: ThemeMode) => {
    set(themeModeBaseAtom, mode);
    saveThemeMode(mode);
    Appearance.setColorScheme(mode === 'system' ? 'auto' : mode);
  }
);
themeModeAtom.debugLabel = 'themeModeAtom';

/** Đọc/đổi chế độ giao diện: const [themeMode, setThemeMode] = useThemeMode(); */
export const useThemeMode = () => useAtom(themeModeAtom);

/** Giao diện thực tế đang hiển thị (đã quy đổi 'system' theo máy) */
export const useColorSchemeApp = (): ColorScheme => {
  const themeMode = useAtomValue(themeModeAtom);
  const systemScheme = useColorScheme();
  if (themeMode === 'system') return systemScheme === 'dark' ? 'dark' : 'light';
  return themeMode;
};
