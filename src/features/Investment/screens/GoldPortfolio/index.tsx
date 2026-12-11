import { useAtomValue } from 'jotai';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LoadingScreen from 'src/components/LoadingScreen';
import { Box } from 'src/components/ui/box';
import { Fab, FabIcon } from 'src/components/ui/fab';
import { AddIcon } from 'src/components/ui/icon';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom } from 'src/features/Work/services';
import useRefreshControl from 'src/hooks/useRefreshControl';
import GoldHoldingBreakdown from '../../components/GoldHoldingBreakdown';
import GoldPriceTable from '../../components/GoldPriceTable';
import GoldTransactionItem from '../../components/GoldTransactionItem';
import ManualPriceList from '../../components/ManualPriceList';
import PortfolioSummary from '../../components/PortfolioSummary';
import SegmentTabs from '../../components/SegmentTabs';
import WorldGoldPrice from '../../components/WorldGoldPrice';
import useDanhMucVang from '../../hooks/useDanhMucVang';
import useGiaTheGioi from '../../hooks/useGiaTheGioi';
import { ELOAI_GIAO_DICH, ELOAI_VANG, LOAI_VANG_THEO_MA } from '../../services';
import { formatLaiLo, formatSoChi, lamTronSoLuong, mauLaiLo } from '../../utils/gold';

type TTab = 'gia' | 'giaoDich';
const TABS: { key: TTab; label: string }[] = [
  { key: 'gia', label: 'Giá vàng' },
  { key: 'giaoDich', label: 'Mua bán' },
];

/**
 * @screen
 * @description Danh mục vàng. Phần chung: thẻ vàng đang giữ (giá trị theo giá mua vào hôm nay, lãi/lỗ
 * tạm tính, chi tiết từng loại). Tab Giá vàng: bảng giá PNJ, giá thế giới, giá tự nhập. Tab Mua bán:
 * lịch sử giao dịch, lãi/lỗ đã chốt. Nút + thêm giao dịch mua/bán
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function GoldPortfolio() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const hien = useAtomValue(hienLuongAtom);
  const [tab, setTab] = useState<TTab>('gia');
  const { dsDangGiu, dsNamGiu, dsGiaoDich, tong, isLoading, lamMoi } = useDanhMucVang();
  const { lamMoi: lamMoiTheGioi } = useGiaTheGioi();
  const lamMoiTatCa = useCallback(
    () => Promise.all([lamMoi(), lamMoiTheGioi()]),
    [lamMoi, lamMoiTheGioi]
  );
  const { refreshing, handleRefresh } = useRefreshControl(lamMoiTatCa);
  const tongChi = lamTronSoLuong(dsDangGiu.reduce((sum, item) => sum + item.soLuong, 0));
  // Số lần tích luỹ = số giao dịch mua (mọi loại vàng, kể cả loại đã bán hết)
  const soLanMua = dsGiaoDich.filter((item) => item.loaiGiaoDich === ELOAI_GIAO_DICH.MUA).length;
  const daBanHet = dsNamGiu.filter((item) => !item.soLuong && Math.round(item.laiDaChot));

  if (isLoading) return <LoadingScreen />;

  return (
    <Box className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 96 }}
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
        <VStack space="lg">
          {!dsGiaoDich.length ? (
            <VStack className="gap-1 rounded-2xl bg-primary/10 p-4">
              <Text className="font-semibold">Chưa có giao dịch vàng</Text>
              <Text size="sm" className="text-muted-foreground">
                Bấm + để thêm các lần mua (và bán) vàng: app tính số vàng đang giữ, giá vốn bình
                quân và lãi/lỗ theo giá mua vào của tiệm hôm nay.
              </Text>
            </VStack>
          ) : (
            <PortfolioSummary
              tieuDe="Vàng đang giữ"
              tong={tong}
              soLuong={tongChi ? formatSoChi(tongChi) : undefined}
              chuThichSoLuong={soLanMua ? `${soLanMua} lần tích luỹ` : undefined}
            >
              <GoldHoldingBreakdown dsDangGiu={dsDangGiu} />
            </PortfolioSummary>
          )}

          <SegmentTabs tabs={TABS} value={tab} onChange={setTab} />

          {tab === 'gia' ? (
            <VStack space="xl">
              <WorldGoldPrice />
              <GoldPriceTable />
              <ManualPriceList dsDangGiu={dsDangGiu} />
            </VStack>
          ) : (
            <VStack space="lg">
              {!!daBanHet.length && (
                <Text size="sm" className="text-muted-foreground">
                  Đã bán hết, lãi/lỗ đã chốt:{' '}
                  {daBanHet.map((item, index) => (
                    <Text key={item.maSanPham} size="sm">
                      {index ? ', ' : ''}
                      {LOAI_VANG_THEO_MA[item.maSanPham as ELOAI_VANG]?.tenNgan ??
                        item.maSanPham}{' '}
                      <Text size="sm" className={mauLaiLo(item.laiDaChot)}>
                        {formatLaiLo(item.laiDaChot, hien)}
                      </Text>
                    </Text>
                  ))}
                </Text>
              )}

              {!dsGiaoDich.length ? (
                <Text size="sm" className="py-6 text-center text-muted-foreground">
                  Chưa có giao dịch. Bấm + để thêm lần mua đầu tiên.
                </Text>
              ) : (
                <VStack space="sm">
                  {dsGiaoDich.map((item) => (
                    <GoldTransactionItem
                      key={item.id}
                      item={item}
                      onPress={() =>
                        navigation.navigate(SCREENS_NAME.GOLD_TRANSACTION_FORM, {
                          giaoDichId: item.id,
                        })
                      }
                    />
                  ))}
                </VStack>
              )}

              {!!dsGiaoDich.length && (
                <Text size="xs" className="text-muted-foreground">
                  Giá trị vàng đang giữ tính theo giá tiệm mua vào (số tiền nhận được nếu bán hôm
                  nay), nên ngay sau khi mua thường lỗ khoảng chênh lệch giữa giá bán ra và mua vào.
                </Text>
              )}
            </VStack>
          )}
        </VStack>
      </ScrollView>

      <Fab
        size="lg"
        placement="bottom right"
        className="h-14 w-14 p-0"
        style={{ marginBottom: insets.bottom }}
        accessibilityLabel="Thêm giao dịch vàng"
        onPress={() => navigation.navigate(SCREENS_NAME.GOLD_TRANSACTION_FORM)}
      >
        <FabIcon as={AddIcon} />
      </Fab>
    </Box>
  );
}
