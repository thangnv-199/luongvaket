import { RefreshControl, ScrollView } from 'react-native';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Heading } from 'src/components/ui/heading';
import { HStack } from 'src/components/ui/hstack';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import ToggleSalaryButton from 'src/features/Work/components/ToggleSalaryButton';
import useRefreshControl from 'src/hooks/useRefreshControl';
import GoldAssetCard from './components/GoldAssetCard';
import useGiaVang from './hooks/useGiaVang';

/**
 * @screen
 * @description Tab Đầu tư: mỗi danh mục đầu tư 1 card tóm tắt (hiện có vàng), bấm vào để xem chi
 * tiết. Kéo xuống để lấy giá mới. Thêm danh mục (bạc, tiền số...): thêm 1 card; từ 2 danh mục trở
 * lên thì thêm thẻ tổng tài sản đầu tư (PortfolioSummary) ở đầu
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function Investment() {
  const theme = useAppTheme();
  const { lamMoi } = useGiaVang();
  const { refreshing, handleRefresh } = useRefreshControl(lamMoi);

  return (
    <SafeAreaViewCustom>
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.PRIMARY]}
            tintColor={theme.PRIMARY}
          />
        }
      >
        <HStack className="mb-6 items-center justify-between">
          <Heading size="2xl">Đầu tư</Heading>
          <ToggleSalaryButton />
        </HStack>

        <VStack space="md">
          <GoldAssetCard />
        </VStack>
      </ScrollView>
    </SafeAreaViewCustom>
  );
}
