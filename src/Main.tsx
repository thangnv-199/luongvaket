import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { Provider as JotaiProvider } from 'jotai';
import moment from 'moment';
import 'moment/locale/vi';
import { LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { ThemeProvider } from 'styled-components/native';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import AppLockGate from './features/AppLock';
import { GluestackUIProvider } from './components/ui/gluestack-ui-provider';
import linking from './configs/linking';
import queryClient from './configs/react-query';
import { migrateDatabase } from './configs/database';
import { AppColors, darkColors, lightColors, useColorSchemeApp } from './configs/theme';
import { baoXongKhoiDong } from './utils/splash';
import './global.css';

moment.locale('vi');

// SQLite cục bộ: tạo/cập nhật bảng trước khi render (src/configs/database.ts)
migrateDatabase();

LogBox.ignoreLogs([
  'VirtualizedLists should never be nested',
  // react-native-css-interop (NativeWind) tự đăng ký ImageBackground khi khởi động; app không dùng.
  // Banner cảnh báo này che thanh tab ở bản dev.
  'ImageBackground is deprecated',
  // react-native-css-interop (NativeWind) truyền dependencies cho hook Reanimated, không ảnh hưởng chạy
  '[Reanimated] Dependencies should only be used on the web',
]);

/** Màu cho React Navigation (nền màn hình, header của stack) theo bảng màu của app */
const createNavigationTheme = (base: Theme, colors: AppColors): Theme => ({
  ...base,
  colors: {
    ...base.colors,
    primary: colors.PRIMARY,
    background: colors.BACKGROUND_PRIMARY,
    card: colors.BACKGROUND_PRIMARY,
    text: colors.TEXT_PRIMARY,
    border: colors.BORDER_PRIMARY,
    notification: colors.ERROR,
  },
});

const NAVIGATION_THEME = {
  light: createNavigationTheme(DefaultTheme, lightColors),
  dark: createNavigationTheme(DarkTheme, darkColors),
};

/**
 * Các provider phụ thuộc chế độ sáng/tối (đọc themeModeAtom nên phải nằm trong JotaiProvider):
 * styled-components theme -> SafeArea -> gluestack-ui (NativeWind) -> ErrorBoundary -> Navigation (deep link) -> App
 */
const ThemedApp = () => {
  const colorScheme = useColorSchemeApp();

  return (
    <ThemeProvider theme={colorScheme === 'dark' ? darkColors : lightColors}>
      <SafeAreaProvider>
        <GluestackUIProvider mode={colorScheme}>
          <ErrorBoundary>
            <GestureHandlerRootView style={{ flex: 1 }}>
              {/* Khoá bằng vân tay: phủ màn khoá lên toàn app khi cần (src/features/AppLock) */}
              <AppLockGate>
                <NavigationContainer
                  linking={linking}
                  theme={NAVIGATION_THEME[colorScheme]}
                  onReady={() => baoXongKhoiDong('dieuHuong')}
                >
                  <App />
                </NavigationContainer>
              </AppLockGate>
              <Toast />
            </GestureHandlerRootView>
          </ErrorBoundary>
        </GluestackUIProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
};

/** Cây provider: Jotai -> React Query -> ThemedApp */
const Main = () => {
  return (
    <JotaiProvider>
      <QueryClientProvider client={queryClient}>
        <ThemedApp />
      </QueryClientProvider>
    </JotaiProvider>
  );
};

export default Main;
