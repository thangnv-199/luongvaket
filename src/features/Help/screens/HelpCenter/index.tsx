import { ScrollView } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { APP_NAME, SCREENS_NAME } from 'src/constants';
import FaqGroup from '../../components/FaqGroup';
import { CAU_HOI_THUONG_GAP } from '../../services';

/**
 * @screen
 * @description Trợ giúp: câu hỏi thường gặp theo nhóm (accordion, có nút mở màn liên quan) + lối
 * vào màn Có gì mới. Mở từ tab Tài khoản
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function HelpCenter() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="lg">
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate(SCREENS_NAME.CHANGELOG)}
          className="rounded-xl bg-primary/10 px-4 py-3 active:opacity-70"
        >
          <HStack className="items-center gap-3">
            <Ionicon name="sparkles-outline" size={22} color={theme.PRIMARY} />
            <VStack className="flex-1">
              <Text className="font-medium">Có gì mới</Text>
              <Text size="sm" className="text-muted-foreground">
                Phiên bản {DeviceInfo.getVersion()} và các thay đổi qua từng bản
              </Text>
            </VStack>
            <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
          </HStack>
        </Pressable>

        <Text className="mt-2 font-semibold">Câu hỏi thường gặp</Text>
        {CAU_HOI_THUONG_GAP.map((nhom) => (
          <FaqGroup key={nhom.tieuDe} nhom={nhom} />
        ))}

        <Text size="xs" className="mt-2 text-center text-muted-foreground">
          {APP_NAME} · Dữ liệu chỉ lưu trên máy này
        </Text>
      </VStack>
    </ScrollView>
  );
}
