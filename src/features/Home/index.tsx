import { RefreshControl, ScrollView } from 'react-native';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { useGetThongTinCaNhan } from 'src/features/Account/services';
import useDuLieuThuNhap from 'src/features/Work/hooks/useDuLieuThuNhap';
import useRefreshControl from 'src/hooks/useRefreshControl';
import CareerCard from './components/CareerCard';
import GettingStarted from './components/GettingStarted';
import GreetingHeader from './components/GreetingHeader';
import IncomeSummaryCard from './components/IncomeSummaryCard';
import InvestmentListCard from './components/InvestmentListCard';
import ReminderList from './components/ReminderList';
import useNhacViec from './hooks/useNhacViec';
import useTaiSanDauTu from './hooks/useTaiSanDauTu';

/**
 * @screen
 * @description Trang chủ (tab): tổng quan tài chính, từ trên xuống:
 * lời chào + ngày dương/âm (GreetingHeader) › danh mục đầu tư (InvestmentListCard: từng danh mục có giao dịch, theo tiền tệ riêng) ›
 * thu nhập tháng/năm (IncomeSummaryCard, khi có thu nhập) › sự nghiệp (CareerCard, khi có nơi làm việc) › hướng dẫn bắt đầu (GettingStarted, khi
 * chưa có thu nhập lẫn giao dịch) › việc cần chú ý (ReminderList).
 * Chỉ đọc dữ liệu có sẵn của tab Công việc / Đầu tư; kéo xuống lấy lại giá danh mục đang hiện
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function Home() {
  const theme = useAppTheme();
  const taiSan = useTaiSanDauTu();
  const { duLieu, dsNoiLamViec, isLoading: dangTaiThuNhap } = useDuLieuThuNhap();
  const { data: thongTin } = useGetThongTinCaNhan();
  const dsNhacViec = useNhacViec(duLieu, taiSan);
  const { refreshing, handleRefresh } = useRefreshControl(taiSan.lamMoi);

  const coThuNhap = duLieu.dsNam.length > 0;
  const coGiaoDich = taiSan.dsCoGiaoDich.length > 0;
  // Chưa đọc xong dữ liệu: không hiện hướng dẫn bắt đầu (tránh nháy với người đã có dữ liệu)
  const daTai = taiSan.daTai && !dangTaiThuNhap;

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
          {coGiaoDich && <InvestmentListCard dsLoai={taiSan.dsCoGiaoDich} taiSan={taiSan} />}
          {coThuNhap && <IncomeSummaryCard duLieu={duLieu} />}
          <CareerCard />
          {daTai && !coThuNhap && !coGiaoDich && (
            <GettingStarted
              coNoiLamViec={dsNoiLamViec.length > 0}
              coGiaoDich={coGiaoDich}
              coThongTinCaNhan={!!thongTin?.ngaySinh && !!thongTin?.gioiTinh}
            />
          )}
          <ReminderList ds={dsNhacViec} />
        </VStack>
      </ScrollView>
    </SafeAreaViewCustom>
  );
}
