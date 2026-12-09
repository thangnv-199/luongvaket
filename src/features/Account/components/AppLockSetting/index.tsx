import { Switch } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import useAppLock from 'src/features/AppLock/hooks/useAppLock';

/**
 * @component
 * @description Bật/tắt khoá app bằng vân tay (src/features/AppLock). Bật/tắt đều phải xác thực
 */
export default function AppLockSetting() {
  const theme = useAppTheme();
  const { enabled, isPending, enable, disable } = useAppLock();

  return (
    <HStack className="items-center gap-3 rounded-xl bg-secondary px-4 py-3">
      <Ionicon name="finger-print" size={22} color={theme.PRIMARY} />
      <VStack className="flex-1">
        <Text className="font-medium">Khoá bằng vân tay</Text>
        {/* <Text size="sm" className="text-muted-foreground">
          {SKIP_APP_LOCK
            ? 'Đang bỏ qua khi chạy dev (SKIP_APP_LOCK=true)'
            : 'Mở app phải xác thực vân tay hoặc mã PIN của máy'}
        </Text> */}
      </VStack>
      <Switch
        accessibilityLabel="Khoá bằng vân tay"
        value={!!enabled}
        disabled={isPending || enabled === null}
        onValueChange={(value) => (value ? enable() : disable())}
        trackColor={{ false: theme.BORDER_SECONDARY, true: theme.PRIMARY }}
        thumbColor={theme.WHITE}
      />
    </HStack>
  );
}
