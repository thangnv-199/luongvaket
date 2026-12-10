import { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LoadingScreen from 'src/components/LoadingScreen';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import IncomeBarChart from '../../components/IncomeBarChart';
import IncomeByCompany from '../../components/IncomeByCompany';
import IncomeOverview from '../../components/IncomeOverview';
import IncomeYearSelector from '../../components/IncomeYearSelector';
import OtherIncomeSection from '../../components/OtherIncomeSection';
import SalaryRaiseStats from '../../components/SalaryRaiseStats';
import useDuLieuThuNhap from '../../hooks/useDuLieuThuNhap';
import { chiSoThang, thangHienTaiIso } from '../../utils';
import { namCuaChiSo, thongKeThuNhap } from '../../utils/income';

/**
 * @screen
 * @description Thống kê thu nhập theo năm / toàn bộ: tổng quan, biểu đồ cột (lương + ngoài lương),
 * theo công ty, tăng lương, danh sách thu nhập ngoài lương. Lương tính từ các mức lương thực nhận ở
 * Nơi làm việc, ngoài lương nhập ở màn này. Nút mắt ở header ẩn/hiện số tiền
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function IncomeStatistics() {
  const insets = useSafeAreaInsets();
  const { duLieu, dsKhac, isLoading } = useDuLieuThuNhap();

  const thangHienTai = chiSoThang(thangHienTaiIso());
  const namNay = namCuaChiSo(thangHienTai);
  const [namChon, setNamChon] = useState(namNay);
  const [toanBo, setToanBo] = useState(false);
  const nam = toanBo ? null : namChon;

  // Chọn được từ năm cũ nhất có thu nhập tới năm nay (luôn có năm nay, kể cả khi chưa có dữ liệu)
  const namDau = Math.min(namNay, ...duLieu.dsNam);
  const namCuoi = Math.max(namNay, ...duLieu.dsNam);

  const thongKe = useMemo(
    () => thongKeThuNhap(duLieu, nam, thangHienTai),
    [duLieu, nam, thangHienTai]
  );

  // Cột chọn sẵn: năm nay => tháng hiện tại; năm cũ => tháng cuối có thu nhập; toàn bộ => năm cuối
  const cotBanDau = useMemo(() => {
    if (nam === namNay) return thangHienTai % 12;
    const coThuNhap = thongKe.cot.map((item, index) => (item.luong + item.khac > 0 ? index : -1));
    return Math.max(0, ...coThuNhap);
  }, [nam, namNay, thangHienTai, thongKe.cot]);

  if (isLoading) return <LoadingScreen />;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="xl">
        <IncomeYearSelector
          namDau={namDau}
          namCuoi={namCuoi}
          namChon={namChon}
          toanBo={toanBo}
          onChangeNam={setNamChon}
          onChangeToanBo={setToanBo}
        />

        <IncomeOverview thongKe={thongKe} nam={nam} laNamNay={nam === namNay} />

        <IncomeBarChart
          key={String(nam)}
          cot={thongKe.cot}
          chonBanDau={cotBanDau}
          onXemChiTietNam={
            toanBo
              ? (namXem) => {
                  setNamChon(namXem);
                  setToanBo(false);
                }
              : undefined
          }
        />

        <IncomeByCompany theoCongTy={thongKe.theoCongTy} />

        <SalaryRaiseStats tangLuong={thongKe.tangLuong} nam={nam} />

        <OtherIncomeSection
          dsKhac={dsKhac}
          nam={nam}
          thangGoiY={nam === null || nam === namNay ? thangHienTaiIso() : `${nam}-12`}
        />

        <Text size="xs" className="text-center text-muted-foreground">
          Lương tính theo các mức lương thực nhận đã nhập ở Nơi làm việc: mỗi tháng lấy mức gần nhất
          đã áp dụng. Số liệu chỉ để tham khảo.
        </Text>
      </VStack>
    </ScrollView>
  );
}
