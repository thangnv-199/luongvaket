import { useCallback, useRef } from 'react';
import { DEBOUNCE_TIME } from 'src/constants';

/**
 * @hook
 * @example const debounce = useDebounce(); debounce(() => setKeyword(text));
 */
const useDebounce = (delay = DEBOUNCE_TIME) => {
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  return useCallback(
    (callback: () => void, overrideDelay?: number) => {
      clearTimeout(timeout.current);
      timeout.current = setTimeout(callback, overrideDelay ?? delay);
    },
    [delay]
  );
};

export default useDebounce;
