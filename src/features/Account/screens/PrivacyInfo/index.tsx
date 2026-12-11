import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import { Button, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { QUYEN_RIENG_TU } from '../../services';

/**
 * @screen
 * @description Quyền riêng tư: dữ liệu lưu trên máy, mạng chỉ để lấy giá, không theo dõi, các cài
 * đặt bảo vệ, sao lưu (QUYEN_RIENG_TU) + nút sang Sao lưu. Mở từ màn Thông tin ứng dụng
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function PrivacyInfo() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useAppNavigation();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="md">
        {QUYEN_RIENG_TU.map((muc) => (
          <HStack key={muc.tieuDe} className="gap-3 rounded-xl bg-secondary px-4 py-3">
            <Ionicon name={muc.icon} size={22} color={theme.PRIMARY} />
            <VStack className="flex-1 gap-1">
              <Text className="font-medium">{muc.tieuDe}</Text>
              <Text size="sm" className="leading-5 text-muted-foreground">
                {muc.noiDung}
              </Text>
            </VStack>
          </HStack>
        ))}

        <Button
          className="mt-2 h-12"
          onPress={() => navigation.navigate(SCREENS_NAME.BACKUP_RESTORE)}
        >
          <Ionicon name="cloud-upload-outline" size={18} color={theme.PRIMARY_FOREGROUND} />
          <ButtonText>Sao lưu dữ liệu</ButtonText>
        </Button>
      </VStack>
    </ScrollView>
  );
}
