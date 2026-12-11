import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { APP_NAME } from 'src/constants';
import FaqGroup from '../../components/FaqGroup';
import { CAU_HOI_THUONG_GAP } from '../../services';

/**
 * @screen
 * @description Trợ giúp: câu hỏi thường gặp theo nhóm (accordion, có nút mở màn liên quan). Mở
 * từ tab Tài khoản (Có gì mới ở màn Thông tin ứng dụng)
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function HelpCenter() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="lg">
        <Text className="font-semibold">Câu hỏi thường gặp</Text>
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
