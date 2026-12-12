import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { Text } from 'src/components/ui/text';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import useDuLieuThuNhap from '../../hooks/useDuLieuThuNhap';
import { hienLuongAtom } from '../../services';
import { chiSoThang, formatSoTien, formatPhanTram, thangHienTaiIso } from '../../utils';
import { namCuaChiSo, thongKeThuNhap } from '../../utils/income';
import SalaryTabCard from '../SalaryTabCard';

/**
 * @component
 * @description Card "Thống kê thu nhập" ở tab Lương: tổng thu nhập năm nay (lương + ngoài
 * lương, tới tháng hiện tại) + % so với cùng kỳ năm trước. Số tiền ẩn/hiện theo nút mắt
 */
export default function IncomeCard() {
  const navigation = useAppNavigation();
  const hienLuong = useAtomValue(hienLuongAtom);
  const { duLieu } = useDuLieuThuNhap();

  const namNay = namCuaChiSo(chiSoThang(thangHienTaiIso()));
  const thongKe = useMemo(() => thongKeThuNhap(duLieu, namNay), [duLieu, namNay]);

  return (
    <SalaryTabCard
      icon="stats-chart-outline"
      title="Thống kê thu nhập"
      onPress={() => navigation.navigate(SCREENS_NAME.INCOME_STATISTICS)}
    >
      {!duLieu.dsNam.length ? (
        'Nhập mức lương hoặc thu nhập ngoài lương để xem thống kê'
      ) : (
        <>
          <Text size="sm">
            Năm {namNay}:{' '}
            <Text size="sm" className="font-semibold">
              {formatSoTien(thongKe.tong, hienLuong)}
            </Text>
          </Text>
          {thongKe.soVoiNamTruoc !== null && (
            <Text size="sm" className="text-muted-foreground">
              <Text
                size="sm"
                className={
                  thongKe.soVoiNamTruoc > 0
                    ? 'font-medium text-success-green'
                    : thongKe.soVoiNamTruoc < 0
                    ? 'font-medium text-destructive'
                    : 'font-medium text-muted-foreground'
                }
              >
                {formatPhanTram(thongKe.soVoiNamTruoc)}
              </Text>{' '}
              so với cùng kỳ năm trước
            </Text>
          )}
        </>
      )}
    </SalaryTabCard>
  );
}
