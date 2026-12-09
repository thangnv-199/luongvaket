import { NavigationContainer } from '@react-navigation/native';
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
import { GluestackUIProvider } from './components/ui/gluestack-ui-provider';
import linking from './configs/linking';
import queryClient from './configs/react-query';
import { colors } from './configs/theme';
import './global.css';

moment.locale('vi');

LogBox.ignoreLogs(['VirtualizedLists should never be nested']);

/**
 * Cây provider: Jotai -> React Query -> styled-components theme
 * -> SafeArea -> gluestack-ui (NativeWind) -> ErrorBoundary -> Navigation (deep link) -> App
 */
const Main = () => {
  return (
    <JotaiProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={colors}>
          <SafeAreaProvider>
            <GluestackUIProvider mode="light">
              <ErrorBoundary>
                <GestureHandlerRootView style={{ flex: 1 }}>
                  <NavigationContainer linking={linking}>
                    <App />
                  </NavigationContainer>
                  <Toast />
                </GestureHandlerRootView>
              </ErrorBoundary>
            </GluestackUIProvider>
          </SafeAreaProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </JotaiProvider>
  );
};

export default Main;
