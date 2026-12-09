import NetInfo from '@react-native-community/netinfo';
import { onlineManager, QueryClient } from '@tanstack/react-query';

// https://tanstack.com/query/v5/docs/framework/react/react-native#online-status-management
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected);
  });
});

// Mặc định KHÔNG tự refetch: cần dữ liệu mới thì dùng useRefreshQueryOnScreenFocus,
// useRefetchQueryOnAppFocus, invalidateQueries hoặc truyền options: { staleTime: 0 }
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

export default queryClient;
