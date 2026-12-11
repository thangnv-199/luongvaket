import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import BackupSection from '../../components/BackupSection';
import RestoreSection from '../../components/RestoreSection';
import useTrangThaiSaoLuu from '../../hooks/useTrangThaiSaoLuu';
import { SO_NGAY_NHAC_SAO_LUU } from '../../services';

/**
 * @screen
 * @description Sao lưu & khôi phục: trạng thái lần sao lưu gần nhất, sao lưu toàn bộ dữ liệu +
 * cài đặt ra file .luongket (mật khẩu tuỳ chọn), khôi phục từ file (thay thế toàn bộ, có hoàn tác)
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function BackupRestore() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { moTa, canNhac } = useTrangThaiSaoLuu();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <VStack space="xl">
        <HStack className="items-center gap-3 rounded-2xl bg-secondary p-4">
          <Ionicon
            name={canNhac ? 'alert-circle-outline' : 'shield-checkmark-outline'}
            size={28}
            color={canNhac ? theme.WARNING : theme.SUCCESS}
          />
          <VStack className="flex-1 gap-0.5">
            <Text className="font-semibold">Sao lưu gần nhất: {moTa.toLowerCase()}</Text>
            <Text size="xs" className="text-muted-foreground">
              Dữ liệu chỉ lưu trên máy này, gỡ app hoặc đổi máy là mất. Nên sao lưu ít nhất mỗi{' '}
              {SO_NGAY_NHAC_SAO_LUU} ngày và cất file ở nơi an toàn (Google Drive, iCloud Drive...).
            </Text>
          </VStack>
        </HStack>

        <VStack space="sm">
          <Text className="font-semibold text-muted-foreground">Sao lưu</Text>
          <Text size="sm" className="text-muted-foreground">
            Mặc định sao lưu toàn bộ: thông tin cá nhân, công việc, lương, thu nhập, BHXH, đầu tư,
            lịch sử giá và cài đặt (giao diện, vùng lương...). Có thể chọn chỉ sao lưu một số mục.
            Không gồm cài đặt khoá vân tay.
          </Text>
          <BackupSection />
        </VStack>

        <VStack space="sm">
          <Text className="font-semibold text-muted-foreground">Khôi phục</Text>
          <RestoreSection />
        </VStack>
      </VStack>
    </ScrollView>
  );
}
