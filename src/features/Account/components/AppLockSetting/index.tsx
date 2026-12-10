import { useAtom } from 'jotai';
import { Switch } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import useAppLock from 'src/features/AppLock/hooks/useAppLock';
import { THOI_GIAN_TU_KHOA_OPTIONS, thoiGianTuKhoaAtom } from 'src/features/AppLock/services';

/**
 * @component
 * @description Bật/tắt khoá app bằng vân tay (src/features/AppLock). Bật/tắt đều phải xác thực.
 * Đang bật thì chọn được thời gian tự khoá khi rời app
 */
export default function AppLockSetting() {
  const theme = useAppTheme();
  const { enabled, isPending, enable, disable } = useAppLock();
  const [thoiGianTuKhoa, setThoiGianTuKhoa] = useAtom(thoiGianTuKhoaAtom);

  return (
    <VStack className="gap-3 rounded-xl bg-secondary px-4 py-3">
      <HStack className="items-center gap-3">
        <Ionicon name="finger-print" size={22} color={theme.PRIMARY} />
        <VStack className="flex-1">
          <Text className="font-medium">Khoá bằng vân tay</Text>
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

      {!!enabled && (
        <VStack className="gap-2 border-t border-border pt-3">
          <Text size="sm" className="text-muted-foreground">
            Tự khoá khi rời app
          </Text>
          <HStack className="gap-1 rounded-lg bg-background p-1">
            {THOI_GIAN_TU_KHOA_OPTIONS.map((option) => {
              const selected = option.value === thoiGianTuKhoa;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Tự khoá ${option.label}`}
                  onPress={() => setThoiGianTuKhoa(option.value)}
                  className={`flex-1 items-center rounded-md py-2 ${
                    selected ? 'bg-primary/10' : ''
                  }`}
                >
                  <Text
                    size="sm"
                    className={selected ? 'font-medium text-primary' : 'text-muted-foreground'}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </HStack>
        </VStack>
      )}
    </VStack>
  );
}
