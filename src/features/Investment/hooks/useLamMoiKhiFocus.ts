import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

/**
 * @hook
 * @description Vào / quay lại màn mà query đã cũ (quá staleTime) thì tự lấy lại. Dùng cho các
 * query lấy giá (staleTime ngắn, khác mặc định Infinity của app)
 */
const useLamMoiKhiFocus = (query: {
  isStale: boolean;
  isFetching: boolean;
  refetch: () => unknown;
}) => {
  const queryRef = useRef(query);
  queryRef.current = query;
  useFocusEffect(
    useCallback(() => {
      if (queryRef.current.isStale && !queryRef.current.isFetching) {
        queryRef.current.refetch();
      }
    }, [])
  );
};

export default useLamMoiKhiFocus;
