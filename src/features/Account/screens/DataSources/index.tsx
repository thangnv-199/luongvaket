import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { NGUON_DU_LIEU } from '../../services';

/**
 * @screen
 * @description Nguồn dữ liệu: nơi lấy giá, tỷ giá và các văn bản làm căn cứ tính lương, bảo hiểm,
 * thuế (NGUON_DU_LIEU), kèm lưu ý số liệu chỉ để tham khảo. Mở từ màn Thông tin ứng dụng
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function DataSources() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="lg">
        {NGUON_DU_LIEU.map((nhom) => (
          <VStack key={nhom.tieuDe} space="sm">
            <HStack className="items-center gap-2">
              <Ionicon name={nhom.icon} size={18} color={theme.PRIMARY} />
              <Text className="font-semibold text-muted-foreground">{nhom.tieuDe}</Text>
            </HStack>
            <VStack className="rounded-xl bg-secondary px-4">
              {nhom.ds.map((nguon, index) => (
                <VStack key={nguon.ten}>
                  {index > 0 && <Divider className="opacity-50" />}
                  <VStack className="gap-0.5 py-3">
                    <Text className="font-medium">{nguon.ten}</Text>
                    <Text size="sm" className="text-muted-foreground">
                      {nguon.moTa}
                    </Text>
                  </VStack>
                </VStack>
              ))}
            </VStack>
          </VStack>
        ))}

        <HStack className="gap-3 rounded-xl bg-primary/10 px-4 py-3">
          <Ionicon name="information-circle-outline" size={20} color={theme.PRIMARY} />
          <Text size="sm" className="flex-1 leading-5">
            Giá lấy từ nguồn công khai, có thể chậm hoặc khác giá thực tế ở tiệm, sàn. Kết quả tính
            lương, bảo hiểm, thuế là ước tính theo quy định hiện hành, chỉ để tham khảo; con số
            chính thức theo cơ quan BHXH, thuế và nơi làm việc.
          </Text>
        </HStack>
      </VStack>
    </ScrollView>
  );
}
