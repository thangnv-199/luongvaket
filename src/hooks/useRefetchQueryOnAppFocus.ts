import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { focusManager } from '@tanstack/react-query';

/**
 * @hook
 * @description Báo cho react-query biết app quay lại foreground. Gọi 1 lần ở App.tsx.
 * Query nào muốn refetch khi app focus thì truyền options: { refetchOnWindowFocus: true, staleTime: 0 }
 */
const useRefetchQueryOnAppFocus = () => {
  useEffect(() => {
    const onAppStateChange = (status: AppStateStatus) => {
      focusManager.setFocused(status === 'active');
    };

    const subscription = AppState.addEventListener('change', onAppStateChange);
    return () => subscription.remove();
  }, []);
};

export default useRefetchQueryOnAppFocus;
