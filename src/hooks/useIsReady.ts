import { useEffect, useState } from 'react';

/**
 * @hook
 * @description Trả true sau lần render đầu, dùng để hoãn render danh sách nặng cho chuyển màn mượt
 */
const useIsReady = () => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setIsReady(true));
    return () => clearTimeout(timeout);
  }, []);

  return isReady;
};

export default useIsReady;
