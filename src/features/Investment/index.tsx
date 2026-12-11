import { useCallback } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Heading } from 'src/components/ui/heading';
import { HStack } from 'src/components/ui/hstack';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import ToggleSalaryButton from 'src/features/Work/components/ToggleSalaryButton';
import useRefreshControl from 'src/hooks/useRefreshControl';
import PortfolioCard from './components/PortfolioCard';
import PortfolioSummary from './components/PortfolioSummary';
import useDanhMuc from './hooks/useDanhMuc';
import { DS_LOAI_DAU_TU, ELOAI_TAI_SAN } from './services';
import { gopTongDanhMuc } from './utils/common';

/**
 * @screen
 * @description Tab Đầu tư: thẻ tổng tài sản đầu tư (khi đã có giao dịch) + mỗi danh mục (vàng, bạc)
 * 1 card tóm tắt, bấm vào để xem chi tiết. Kéo xuống để lấy giá mới. Thêm danh mục: thêm cấu hình
 * vào CAU_HINH_DAU_TU + 1 dòng useDanhMuc ở đây
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function Investment() {
  const theme = useAppTheme();
  const vang = useDanhMuc(ELOAI_TAI_SAN.VANG);
  const bac = useDanhMuc(ELOAI_TAI_SAN.BAC);
  const { lamMoi: lamMoiVang } = vang;
  const { lamMoi: lamMoiBac } = bac;
  const lamMoi = useCallback(
    () => Promise.all([lamMoiVang(), lamMoiBac()]),
    [lamMoiVang, lamMoiBac]
  );
  const { refreshing, handleRefresh } = useRefreshControl(lamMoi);
  const dsDanhMuc = [vang, bac];
  const coGiaoDich = dsDanhMuc.some((item) => item.dsGiaoDich.length);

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
          {coGiaoDich && (
            <PortfolioSummary
              tieuDe="Tổng tài sản đầu tư"
              tong={gopTongDanhMuc(dsDanhMuc.map((item) => item.tong))}
            />
          )}
          {DS_LOAI_DAU_TU.map((loai) => (
            <PortfolioCard key={loai} loaiTaiSan={loai} />
          ))}
        </VStack>
      </ScrollView>
    </SafeAreaViewCustom>
  );
}
