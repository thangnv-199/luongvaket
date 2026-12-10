import { useAtom } from 'jotai';
import { Platform, Switch } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { cheNoiDungAtom } from 'src/features/AppLock/services';

/** Android che bằng FLAG_SECURE => chặn luôn chụp màn hình */
const CHAN_CHUP_MAN_HINH = Platform.OS === 'android';

/**
 * @component
 * @description Bật/tắt che nội dung app ở danh sách app đang mở (src/utils/privacyScreen.ts)
 */
export default function PrivacyScreenSetting() {
  const theme = useAppTheme();
  const [cheNoiDung, setCheNoiDung] = useAtom(cheNoiDungAtom);

  return (
    <HStack className="items-center gap-3 rounded-xl bg-secondary px-4 py-3">
      <Ionicon name="eye-off-outline" size={22} color={theme.PRIMARY} />
      <VStack className="flex-1">
        <Text className="font-medium">Che khi chuyển app</Text>
        <Text size="sm" className="text-muted-foreground">
          {CHAN_CHUP_MAN_HINH
            ? 'Ẩn ở danh sách app gần đây, chặn cả chụp màn hình'
            : 'Ẩn ở danh sách app gần đây'}
        </Text>
      </VStack>
      <Switch
        accessibilityLabel="Che nội dung khi chuyển app"
        value={cheNoiDung}
        onValueChange={setCheNoiDung}
        trackColor={{ false: theme.BORDER_SECONDARY, true: theme.PRIMARY }}
        thumbColor={theme.WHITE}
      />
    </HStack>
  );
}
