import { ReactNode, useEffect } from 'react';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import { useGetUserInfo } from 'src/services';
import LoadingScreen from '../LoadingScreen';

export interface IProtectedScreenProps {
  children: ReactNode;
}

/**
 * @component
 * @description Bọc màn hình cần đăng nhập: chưa lấy được user => reset về màn Login
 */
export default function ProtectedScreen({ children }: IProtectedScreenProps) {
  const navigation = useAppNavigation();
  const { data: user, isLoading } = useGetUserInfo();

  useEffect(() => {
    if (!isLoading && !user) {
      navigation.reset({ index: 0, routes: [{ name: SCREENS_NAME.LOGIN }] });
    }
  }, [isLoading, user, navigation]);

  if (isLoading || !user) return <LoadingScreen />;

  return <>{children}</>;
}
