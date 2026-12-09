import { useCallback, useState } from 'react';

/**
 * @hook
 * @description Pull-to-refresh cho FlatList/ScrollView
 * @example const { refreshing, handleRefresh } = useRefreshControl(refetch);
 */
const useRefreshControl = (callback: () => Promise<any>) => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await callback();
    } finally {
      setRefreshing(false);
    }
  }, [callback]);

  return { refreshing, handleRefresh };
};

export default useRefreshControl;
