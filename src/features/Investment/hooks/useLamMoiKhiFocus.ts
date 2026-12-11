import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

/**
 * @hook
 * @description Vào / quay lại màn mà query đã cũ (quá staleTime) thì tự lấy lại. Dùng cho các
 * query lấy giá (staleTime ngắn, khác mặc định Infinity của app). enabled = false => không tự lấy
 */
const useLamMoiKhiFocus = (
  query: {
    isStale: boolean;
    isFetching: boolean;
    refetch: () => unknown;
  },
  enabled = true
) => {
  const queryRef = useRef(query);
  queryRef.current = query;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  useFocusEffect(
    useCallback(() => {
      if (enabledRef.current && queryRef.current.isStale && !queryRef.current.isFetching) {
        queryRef.current.refetch();
      }
    }, [])
  );
};

export default useLamMoiKhiFocus;
