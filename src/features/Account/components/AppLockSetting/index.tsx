import { useAtom } from 'jotai';
import { useState } from 'react';
import { Switch } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import SelectSheet from 'src/components/SelectSheet';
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
 * Đang bật thì chọn được thời gian tự khoá khi rời app (bấm mở danh sách chọn)
 */
export default function AppLockSetting() {
  const theme = useAppTheme();
  const { enabled, isPending, enable, disable } = useAppLock();
  const [thoiGianTuKhoa, setThoiGianTuKhoa] = useAtom(thoiGianTuKhoaAtom);
  const [moChon, setMoChon] = useState(false);
  const nhanThoiGian =
    THOI_GIAN_TU_KHOA_OPTIONS.find((option) => option.value === thoiGianTuKhoa)?.label ?? '';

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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tự khoá khi rời app: ${nhanThoiGian}, bấm để đổi`}
          onPress={() => setMoChon(true)}
          className="border-t border-border pt-3 active:opacity-70"
        >
          <HStack className="items-center gap-3">
            <Ionicon name="timer-outline" size={22} color={theme.PRIMARY} />
            <Text className="flex-1 font-medium">Tự khoá khi rời app</Text>
            <Text size="sm" className="text-muted-foreground">
              {nhanThoiGian}
            </Text>
            <Ionicon name="chevron-down" size={18} color={theme.TEXT_TERNARY} />
          </HStack>
        </Pressable>
      )}

      <SelectSheet
        isOpen={moChon}
        tieuDe="Tự khoá khi rời app"
        options={THOI_GIAN_TU_KHOA_OPTIONS}
        value={thoiGianTuKhoa}
        onChange={setThoiGianTuKhoa}
        onClose={() => setMoChon(false)}
      />
    </VStack>
  );
}
