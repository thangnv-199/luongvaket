import { useAtomValue } from 'jotai';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StyleSheet, View } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { Heading } from 'src/components/ui/heading';
import { Text } from 'src/components/ui/text';
import { useAppTheme } from 'src/configs/theme';
import { APP_NAME } from 'src/constants';
import useAppLock, { SKIP_APP_LOCK } from './hooks/useAppLock';
import { baoXongKhoiDong } from 'src/utils/splash';
import { dangChayKhongTuKhoa, isAppLockEnabled, thoiGianTuKhoaAtom } from './services';

/**
 * @component
 * @description Khoá app bằng vân tay (src/features/AppLock). Bọc toàn bộ app ở src/Main.tsx:
 * nội dung vẫn render bên dưới (giữ state điều hướng), khi khoá thì phủ màn khoá lên trên.
 * Khoá khi mở app và khi quay lại sau khi rời app quá thời gian tự khoá (thoiGianTuKhoaAtom, chọn ở
 * tab Tài khoản). Mở màn hệ thống qua chayKhongTuKhoa (chọn/lưu file) không tính là rời app.
 */
export default function AppLockGate({ children }: { children: ReactNode }) {
  if (SKIP_APP_LOCK) return <SkipAppLock>{children}</SkipAppLock>;
  return <AppLockGateInner>{children}</AppLockGateInner>;
}

/** Bản dev bỏ khoá (SKIP_APP_LOCK): báo splash là phần khoá đã xong ngay */
function SkipAppLock({ children }: { children: ReactNode }) {
  useEffect(() => baoXongKhoiDong('khoaApp'), []);
  return <>{children}</>;
}

function AppLockGateInner({ children }: { children: ReactNode }) {
  const theme = useAppTheme();
  const { enabled, locked, setEnabled, setLocked, unlock } = useAppLock();
  const [failed, setFailed] = useState(false);
  // Đang xác thực: từ lúc hiện hộp thoại tới khi keychain giải mã xong (sau khi nhận vân tay còn
  // một khoảng chờ nhỏ) => hiện trạng thái đang mở khoá thay vì nút bấm
  const [dangMoKhoa, setDangMoKhoa] = useState(false);
  const thoiGianTuKhoa = useAtomValue(thoiGianTuKhoaAtom);
  const backgroundAtRef = useRef<number | null>(null);

  // Mở app: đọc trạng thái bật khoá
  useEffect(() => {
    isAppLockEnabled()
      .catch(() => false)
      .then((value) => {
        setEnabled(value);
        if (!value) setLocked(false);
        // Đã biết trạng thái khoá => có thể ẩn splash (đang khoá thì màn khoá hiện ngay sau splash)
        baoXongKhoiDong('khoaApp');
      });
  }, [setEnabled, setLocked]);

  // Rời app quá lâu => khoá lại
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        backgroundAtRef.current = dangChayKhongTuKhoa() ? null : Date.now();
      } else if (state === 'active' && backgroundAtRef.current) {
        if (enabled && Date.now() - backgroundAtRef.current >= thoiGianTuKhoa) setLocked(true);
        backgroundAtRef.current = null;
      }
    });
    return () => subscription.remove();
  }, [enabled, setLocked, thoiGianTuKhoa]);

  const isLocked = enabled === null || (enabled && locked);

  const thuMoKhoa = useCallback(async () => {
    setFailed(false);
    setDangMoKhoa(true);
    const ok = await unlock();
    if (ok === null) return; // lần xác thực khác đang chạy, nó sẽ tự cập nhật trạng thái
    setDangMoKhoa(false);
    setFailed(!ok);
  }, [unlock]);

  // Đang khoá: tự hiện hộp thoại xác thực
  useEffect(() => {
    if (!enabled || !locked) return;
    thuMoKhoa();
  }, [enabled, locked, thuMoKhoa]);

  // Đang khoá: nút Back thoát app thay vì điều hướng phía dưới
  useEffect(() => {
    if (!isLocked) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      BackHandler.exitApp();
      return true;
    });
    return () => subscription.remove();
  }, [isLocked]);

  return (
    <>
      {children}
      {isLocked && (
        <View
          style={StyleSheet.absoluteFill}
          className="items-center justify-center bg-background px-8"
        >
          {/* enabled === null: đang đọc trạng thái, chỉ che nội dung */}
          {enabled && (
            <>
              <Ionicon name="finger-print" size={72} color={theme.PRIMARY} />
              <Heading size="xl" className="mt-6">
                {APP_NAME} đang khoá
              </Heading>
              <Text className="mt-2 text-center text-muted-foreground">
                {failed
                  ? 'Chưa xác thực được. Bấm Mở khoá để thử lại.'
                  : 'Xác thực bằng vân tay hoặc mã PIN của máy để tiếp tục.'}
              </Text>
              <Button
                // Đang mở khoá: chặn bấm nhưng không làm mờ để spinner, chữ vẫn rõ
                className="mt-8 h-12 w-full data-[disabled=true]:opacity-100"
                isDisabled={dangMoKhoa}
                accessibilityState={{ busy: dangMoKhoa, disabled: dangMoKhoa }}
                onPress={thuMoKhoa}
              >
                {dangMoKhoa && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
                <ButtonText>{dangMoKhoa ? 'Đang mở khoá…' : 'Mở khoá'}</ButtonText>
              </Button>
            </>
          )}
        </View>
      )}
    </>
  );
}
