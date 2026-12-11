import { useAtom } from 'jotai';
import { useCallback, useRef, useState } from 'react';
import Toast from 'react-native-toast-message';
import {
  appLockedAtom,
  appLockEnabledAtom,
  authenticateAppLock,
  disableAppLock,
  enableAppLock,
  isAppLockAvailable,
} from '../services';

/** Đang chạy dev và .env.development có SKIP_APP_LOCK=true => bỏ qua màn khoá (bản release luôn khoá) */
export const SKIP_APP_LOCK = __DEV__ && process.env.SKIP_APP_LOCK === 'true';

/**
 * @hook
 * @description Trạng thái + thao tác khoá app: mở khoá, bật, tắt
 */
export default function useAppLock() {
  const [enabled, setEnabled] = useAtom(appLockEnabledAtom);
  const [locked, setLocked] = useAtom(appLockedAtom);
  const [isPending, setIsPending] = useState(false);
  const authenticatingRef = useRef(false);

  /**
   * Hiện hộp thoại xác thực, thành công thì mở khoá. Trả về true nếu đã mở, false nếu huỷ/sai,
   * null nếu đang có lần xác thực khác chạy (bỏ qua lần gọi này)
   */
  const unlock = useCallback(async (): Promise<boolean | null> => {
    if (authenticatingRef.current) return null;
    authenticatingRef.current = true;
    const result = await authenticateAppLock();
    authenticatingRef.current = false;

    if (result === 'success') {
      setLocked(false);
      return true;
    }
    if (result === 'unavailable') {
      // Máy đã bỏ khoá màn hình => không thể xác thực nữa, tự tắt khoá để không bị kẹt ngoài app
      await disableAppLock();
      setEnabled(false);
      setLocked(false);
      Toast.show({
        type: 'info',
        text1: 'Đã tắt khoá ứng dụng',
        text2: 'Máy không còn khoá màn hình',
      });
      return true;
    }
    return false;
  }, [setEnabled, setLocked]);

  const enable = useCallback(async () => {
    setIsPending(true);
    try {
      if (!(await isAppLockAvailable())) {
        Toast.show({
          type: 'error',
          text1: 'Chưa thể bật khoá',
          text2: 'Hãy đặt khoá màn hình và vân tay trong Cài đặt của máy',
        });
        return;
      }
      if (await enableAppLock()) {
        setEnabled(true);
        setLocked(false);
        Toast.show({ type: 'success', text1: 'Đã bật khoá bằng vân tay' });
      }
    } finally {
      setIsPending(false);
    }
  }, [setEnabled, setLocked]);

  const disable = useCallback(async () => {
    setIsPending(true);
    try {
      // Phải xác thực mới được tắt
      if ((await authenticateAppLock('Xác nhận tắt khoá')) === 'cancel') return;
      await disableAppLock();
      setEnabled(false);
      Toast.show({ type: 'success', text1: 'Đã tắt khoá bằng vân tay' });
    } finally {
      setIsPending(false);
    }
  }, [setEnabled]);

  return { enabled, locked, isPending, setEnabled, setLocked, unlock, enable, disable };
}
