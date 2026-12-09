import { useEffect } from 'react';
import { Alert, BackHandler } from 'react-native';
import { useAppNavigation } from 'src/configs/navigation';
import { APP_NAME, SCREENS_NAME } from 'src/constants';

/**
 * @hook
 * @description Android: hỏi xác nhận khi bấm back ở màn gốc / màn đăng nhập
 */
const useConfirmExitApp = () => {
  const navigation = useAppNavigation();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const routes = navigation.getState()?.routes ?? [];
      const lastRoute = routes[routes.length - 1];

      if (routes.length > 1 && lastRoute?.name !== SCREENS_NAME.LOGIN) return false;

      Alert.alert('', `Bạn có muốn thoát ${APP_NAME}?`, [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Thoát', onPress: () => BackHandler.exitApp() },
      ]);

      return true;
    });

    return () => subscription.remove();
  }, [navigation]);
};

export default useConfirmExitApp;
