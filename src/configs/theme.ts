import { useTheme } from 'styled-components/native';
import * as LIGHT_THEME from './theme.light';

/**
 * Bảng màu cho chỗ cần giá trị màu trực tiếp (icon, tab bar, styled-components: props.theme.XXX).
 * Component gluestack-ui dùng className Tailwind (bg-primary, text-muted-foreground...),
 * token của Tailwind khai báo ở src/components/ui/gluestack-ui-provider/config.ts — đổi màu thì sửa CẢ 2 nơi.
 */
export const colors = { ...LIGHT_THEME };

export type AppColors = typeof colors;
export type ColorKey = keyof AppColors;

/** Màu theo theme: const theme = useAppTheme(); theme.PRIMARY */
export const useAppTheme = () => useTheme() as AppColors;
