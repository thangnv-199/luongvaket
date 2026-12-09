import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

type IRefetch = () => Promise<any>;

/**
 * @hook
 * @description Refetch query mỗi khi quay lại màn hình (bỏ qua lần focus đầu tiên)
 * @example useRefreshQueryOnScreenFocus(refetch)
 */
const useRefreshQueryOnScreenFocus = (refetch: IRefetch | IRefetch[]) => {
  const firstTimeRef = useRef(true);
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  useFocusEffect(
    useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
        return;
      }

      const list = Array.isArray(refetchRef.current) ? refetchRef.current : [refetchRef.current];
      list.forEach((r) => r());
    }, [])
  );
};

export default useRefreshQueryOnScreenFocus;
