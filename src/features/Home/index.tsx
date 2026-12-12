import { useAtomValue } from 'jotai';
import { Fragment, ReactNode } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { useGetThongTinCaNhan } from 'src/features/Account/services';
import { ngayNhanLuongAtom } from 'src/features/Salary/services';
import useDuLieuThuNhap from 'src/features/Salary/hooks/useDuLieuThuNhap';
import useRefreshControl from 'src/hooks/useRefreshControl';
import CareerSummaryCard from './components/CareerSummaryCard';
import GettingStarted from './components/GettingStarted';
import GreetingHeader from './components/GreetingHeader';
import SalarySummaryCard from './components/SalarySummaryCard';
import VaultListCard from './components/VaultListCard';
import RecentActivityCard from './components/RecentActivityCard';
import ReminderList from './components/ReminderList';
import useHoatDongGanDay from './hooks/useHoatDongGanDay';
import useNhacViec from './hooks/useNhacViec';
import useTaiSanDauTu from './hooks/useTaiSanDauTu';
import { cauHinhTrangChuAtom } from './services/Home.atom';
import { ETHE_TRANG_CHU } from './services/Home.enum';

/**
 * @screen
 * @description Trang chủ (tab): tổng quan tài chính. Lời chào + ngày dương/âm (GreetingHeader) luôn ở
 * đầu, hướng dẫn bắt đầu (GettingStarted) khi chưa có thu nhập lẫn giao dịch, rồi các thẻ theo bố cục
 * người dùng chọn (cauHinhTrangChuAtom, màn HomeCustomize): danh mục đầu tư (VaultListCard: danh
 * mục chọn ở tab Két + danh mục có giao dịch), thu nhập tháng/năm + đếm ngược ngày nhận lương (SalarySummaryCard, khi có thu nhập hoặc đã đặt ngày nhận lương), sự nghiệp (CareerSummaryCard, khi
 * có nơi làm việc), hoạt động gần đây (RecentActivityCard), việc cần chú ý (ReminderList). Cuối trang: nút Tuỳ chỉnh trang chủ.
 * Chỉ đọc dữ liệu có sẵn của tab Lương / Két; kéo xuống lấy lại giá danh mục đang hiện
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function Home() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const taiSan = useTaiSanDauTu();
  const { duLieu, dsNoiLamViec, isLoading: dangTaiThuNhap } = useDuLieuThuNhap();
  const { data: thongTin } = useGetThongTinCaNhan();
  const dsNhacViec = useNhacViec(duLieu, taiSan);
  const dsHoatDong = useHoatDongGanDay(taiSan);
  const { refreshing, handleRefresh } = useRefreshControl(taiSan.lamMoi);
  const { thuTu, an } = useAtomValue(cauHinhTrangChuAtom);

  const coThuNhap = duLieu.dsNam.length > 0;
  // Đã đặt ngày nhận lương => thẻ Lương vẫn hiện (chỉ dòng đếm ngược) khi chưa có thu nhập
  const coNgayLuong = useAtomValue(ngayNhanLuongAtom).ngay !== null;
  const coGiaoDich = taiSan.dsCoGiaoDich.length > 0;
  // Chưa đọc xong dữ liệu: không hiện hướng dẫn bắt đầu (tránh nháy với người đã có dữ liệu)
  const daTai = taiSan.daTai && !dangTaiThuNhap;

  const THE: Record<ETHE_TRANG_CHU, ReactNode> = {
    [ETHE_TRANG_CHU.KET]: taiSan.dsHien.length > 0 && (
      <VaultListCard dsLoai={taiSan.dsHien} taiSan={taiSan} />
    ),
    [ETHE_TRANG_CHU.LUONG]: (coThuNhap || coNgayLuong) && (
      <SalarySummaryCard duLieu={duLieu} coThuNhap={coThuNhap} />
    ),
    [ETHE_TRANG_CHU.SU_NGHIEP]: dsNoiLamViec.length > 0 && <CareerSummaryCard />,
    [ETHE_TRANG_CHU.HOAT_DONG]: dsHoatDong.length > 0 && <RecentActivityCard ds={dsHoatDong} />,
    [ETHE_TRANG_CHU.VIEC_CAN_CHU_Y]: dsNhacViec.length > 0 && <ReminderList ds={dsNhacViec} />,
  };

  return (
    <SafeAreaViewCustom>
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          taiSan.dsHien.length ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.PRIMARY]}
              tintColor={theme.PRIMARY}
            />
          ) : undefined
        }
      >
        <GreetingHeader />

        <VStack space="lg">
          {daTai && !coThuNhap && !coGiaoDich && (
            <GettingStarted
              coNoiLamViec={dsNoiLamViec.length > 0}
              coGiaoDich={coGiaoDich}
              coThongTinCaNhan={!!thongTin?.ngaySinh && !!thongTin?.gioiTinh}
            />
          )}
          {thuTu
            .filter((the) => !an.includes(the) && THE[the])
            .map((the) => (
              <Fragment key={the}>{THE[the]}</Fragment>
            ))}

          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate(SCREENS_NAME.HOME_CUSTOMIZE)}
            className="flex-row items-center justify-center gap-1.5 self-center rounded-full px-4 py-2 active:opacity-60"
          >
            <Ionicon name="options-outline" size={16} color={theme.TEXT_SECONDARY} />
            <Text size="sm" className="text-muted-foreground">
              Tuỳ chỉnh trang chủ
            </Text>
          </Pressable>
        </VStack>
      </ScrollView>
    </SafeAreaViewCustom>
  );
}
