import { useQueryClient } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import LoadingScreen from 'src/components/LoadingScreen';
import { Box } from 'src/components/ui/box';
import { Fab, FabIcon } from 'src/components/ui/fab';
import { HStack } from 'src/components/ui/hstack';
import { AddIcon } from 'src/components/ui/icon';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom } from 'src/features/Work/services';
import useRefreshControl from 'src/hooks/useRefreshControl';
import CoinPriceSection from '../../components/CoinPriceSection';
import HoldingBreakdown from '../../components/HoldingBreakdown';
import ManualPriceList from '../../components/ManualPriceList';
import PortfolioSummary from '../../components/PortfolioSummary';
import PriceTable from '../../components/PriceTable';
import SegmentTabs from '../../components/SegmentTabs';
import TransactionItem from '../../components/TransactionItem';
import WorldPrice from '../../components/WorldPrice';
import useDanhMuc from '../../hooks/useDanhMuc';
import useGiaTheGioi from '../../hooks/useGiaTheGioi';
import useXuatCsvGiaoDich from '../../hooks/useXuatCsvGiaoDich';
import { layThiTruongCoinKey, tenSanPham } from '../../services';
import { formatLaiLo, formatSoLuong, mauLaiLo } from '../../utils/common';

type TTab = 'gia' | 'giaoDich';

/**
 * @screen
 * @description Danh mục 1 loại tài sản (vàng, bạc: route param loaiTaiSan). Phần chung: thẻ đang giữ
 * (giá trị theo giá mua vào hôm nay, lãi/lỗ tạm tính, tổng số lượng, số lần tích luỹ, chi tiết từng
 * sản phẩm). Tab Giá: giá tự nhập, bảng giá nguồn tự động, giá thế giới. Tab Mua bán: lịch sử giao
 * dịch, lãi/lỗ đã chốt, xuất CSV, nhập file sàn (tiền số). Nút + thêm giao dịch mua/bán
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function Portfolio() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const hien = useAtomValue(hienLuongAtom);
  const { params } = useAppRoute<'AssetPortfolio'>();
  const loaiTaiSan = params.loaiTaiSan;
  const [tab, setTab] = useState<TTab>('gia');
  const {
    cauHinh,
    dsDangGiu,
    dsNamGiu,
    dsGiaoDich,
    tong,
    tongSoLuong,
    soLanMua,
    isLoading,
    lamMoi,
  } = useDanhMuc(loaiTaiSan);
  const { lamMoi: lamMoiTheGioi } = useGiaTheGioi(loaiTaiSan);
  const { dangXuat, xuat } = useXuatCsvGiaoDich(loaiTaiSan);
  const queryClient = useQueryClient();
  const motGia = !!cauHinh.motGia;
  // Bảng thị trường tiền số: chỉ lấy lại trang đầu (đỡ tốn lượt gọi CoinGecko)
  const lamMoiTatCa = useCallback(
    () =>
      Promise.all([
        lamMoi(),
        lamMoiTheGioi(),
        motGia ? queryClient.resetQueries({ queryKey: [layThiTruongCoinKey] }) : undefined,
      ]),
    [lamMoi, lamMoiTheGioi, motGia, queryClient]
  );
  const { refreshing, handleRefresh } = useRefreshControl(lamMoiTatCa);
  const daBanHet = dsNamGiu.filter((item) => !item.soLuong && Math.round(item.laiDaChot * 100));
  const tabs: { key: TTab; label: string }[] = [
    { key: 'gia', label: `Giá ${cauHinh.tenThuong}` },
    { key: 'giaoDich', label: 'Mua bán' },
  ];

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
              <Text className="font-semibold">Chưa có giao dịch {cauHinh.tenThuong}</Text>
              <Text size="sm" className="text-muted-foreground">
                Bấm + để thêm các lần mua (và bán) {cauHinh.tenThuong}: app tính số{' '}
                {cauHinh.tenThuong} đang giữ, giá vốn bình quân và lãi/lỗ theo{' '}
                {cauHinh.motGia ? 'giá thị trường hiện tại' : 'giá mua vào của tiệm hôm nay'}.
              </Text>
            </VStack>
          ) : (
            <PortfolioSummary
              tieuDe={`${cauHinh.ten} đang giữ`}
              tong={tong}
              tienTe={cauHinh.tienTe}
              soLuong={
                cauHinh.donViTheoSanPham
                  ? dsDangGiu.length
                    ? `${dsDangGiu.length} coin`
                    : undefined
                  : tongSoLuong
                  ? formatSoLuong(tongSoLuong, cauHinh)
                  : undefined
              }
              chuThichSoLuong={soLanMua ? `${soLanMua} lần tích luỹ` : undefined}
              canhBaoThieuGia={`Có ${
                cauHinh.donViTheoSanPham ? 'coin' : `loại ${cauHinh.tenThuong}`
              } chưa có giá, đang tạm tính bằng giá vốn. Nhập giá ở tab Giá ${cauHinh.tenThuong}`}
            >
              <HoldingBreakdown cauHinh={cauHinh} dsDangGiu={dsDangGiu} />
            </PortfolioSummary>
          )}

          <SegmentTabs tabs={tabs} value={tab} onChange={setTab} />

          {tab === 'gia' ? (
            <VStack space="xl">
              <WorldPrice loaiTaiSan={loaiTaiSan} />
              {motGia ? <CoinPriceSection /> : <PriceTable loaiTaiSan={loaiTaiSan} />}
              <ManualPriceList cauHinh={cauHinh} dsDangGiu={dsDangGiu} />
            </VStack>
          ) : (
            <VStack space="lg">
              {!!daBanHet.length && (
                <Text size="sm" className="text-muted-foreground">
                  Đã bán hết, lãi/lỗ đã chốt:{' '}
                  {daBanHet.map((item, index) => (
                    <Text key={item.maSanPham} size="sm">
                      {index ? ', ' : ''}
                      {tenSanPham(cauHinh, item.maSanPham)}{' '}
                      <Text size="sm" className={mauLaiLo(item.laiDaChot)}>
                        {formatLaiLo(item.laiDaChot, hien, cauHinh.tienTe)}
                      </Text>
                    </Text>
                  ))}
                </Text>
              )}

              {(!!dsGiaoDich.length || !!cauHinh.choNhapXuatCsv) && (
                <HStack className="items-center justify-between gap-3">
                  <Text size="sm" className="flex-1 text-muted-foreground">
                    {dsGiaoDich.length ? `${dsGiaoDich.length} giao dịch` : ''}
                  </Text>
                  {!!cauHinh.choNhapXuatCsv && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Nhập giao dịch từ file CSV của sàn"
                      onPress={() => navigation.navigate(SCREENS_NAME.ASSET_IMPORT)}
                      hitSlop={8}
                      className="flex-row items-center gap-1.5 active:opacity-70"
                    >
                      <Ionicon name="document-attach-outline" size={16} color={theme.PRIMARY} />
                      <Text size="sm" className="font-medium text-primary">
                        Nhập CSV
                      </Text>
                    </Pressable>
                  )}
                  {!!cauHinh.choNhapXuatCsv && !!dsGiaoDich.length && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Xuất giao dịch ${cauHinh.tenThuong} ra file CSV`}
                      disabled={dangXuat}
                      onPress={xuat}
                      hitSlop={8}
                      className="flex-row items-center gap-1.5 active:opacity-70"
                    >
                      {dangXuat ? (
                        <ActivityIndicator size="small" color={theme.PRIMARY} />
                      ) : (
                        <Ionicon name="download-outline" size={16} color={theme.PRIMARY} />
                      )}
                      <Text size="sm" className="font-medium text-primary">
                        Xuất CSV
                      </Text>
                    </Pressable>
                  )}
                </HStack>
              )}

              {!dsGiaoDich.length ? (
                <Text size="sm" className="py-6 text-center text-muted-foreground">
                  {cauHinh.choNhapXuatCsv
                    ? 'Chưa có giao dịch. Bấm + để thêm lần mua đầu tiên, hoặc nhập file CSV lịch sử lệnh từ sàn.'
                    : 'Chưa có giao dịch. Bấm + để thêm lần mua đầu tiên.'}
                </Text>
              ) : (
                <VStack space="sm">
                  {dsGiaoDich.map((item) => (
                    <TransactionItem
                      key={item.id}
                      cauHinh={cauHinh}
                      item={item}
                      onPress={() =>
                        navigation.navigate(SCREENS_NAME.ASSET_TRANSACTION_FORM, {
                          loaiTaiSan,
                          giaoDichId: item.id,
                        })
                      }
                    />
                  ))}
                </VStack>
              )}

              {!!dsGiaoDich.length && (
                <Text size="xs" className="text-muted-foreground">
                  {cauHinh.ghiChuDinhGia}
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
        accessibilityLabel={`Thêm giao dịch ${cauHinh.tenThuong}`}
        onPress={() => navigation.navigate(SCREENS_NAME.ASSET_TRANSACTION_FORM, { loaiTaiSan })}
      >
        <FabIcon as={AddIcon} />
      </Fab>
    </Box>
  );
}
