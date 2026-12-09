import { useEffect } from 'react';
import { Alert, BackHandler } from 'react-native';
import { useAppNavigation } from 'src/configs/navigation';
import { APP_NAME } from 'src/constants';

/**
 * @hook
 * @description Android: hỏi xác nhận khi bấm back ở màn gốc
 */
const useConfirmExitApp = () => {
  const navigation = useAppNavigation();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const routes = navigation.getState()?.routes ?? [];
      if (routes.length > 1) return false;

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
