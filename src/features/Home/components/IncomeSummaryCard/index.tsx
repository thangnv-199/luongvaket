import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom } from 'src/features/Work/services';
import type { IDuLieuThuNhap } from 'src/features/Work/services/Income.type';
import {
  chiSoThang,
  formatSoTien,
  formatPhanTram,
  phanTramThayDoi,
  thangHienTaiIso,
} from 'src/features/Work/utils';
import { namCuaChiSo, thongKeThuNhap } from 'src/features/Work/utils/income';
import PaydayCountdown from '../PaydayCountdown';

/** Màu % thay đổi: tăng xanh, giảm đỏ */
const mauThayDoi = (phanTram: number) =>
  phanTram > 0 ? 'text-success-green' : phanTram < 0 ? 'text-destructive' : 'text-muted-foreground';

interface IDongThuNhap {
  key: string;
  icon: IoniconProps['name'];
  tieuDe: string;
  moTa: string;
  soTien: number;
  /** % thay đổi + nhãn so sánh, không có => ẩn */
  thayDoi: { phanTram: number; nhan: string } | null;
}

/**
 * @component
 * @description Thẻ "Thu nhập" ở Trang chủ, cùng khung với thẻ Đầu tư (InvestmentListCard): tiêu đề
 * section ngoài thẻ (như Việc cần chú ý) + mỗi kỳ 1 dòng (icon, kỳ, số tiền bên phải, % thay đổi): tháng này so với tháng trước, năm nay
 * so cùng kỳ năm trước (chạm => Thống kê thu nhập); cuối thẻ: đếm ngược ngày nhận lương
 * (PaydayCountdown, khi đã đặt ngày). Chưa có thu nhập => chỉ dòng đếm ngược
 */
export default function IncomeSummaryCard({
  duLieu,
  coThuNhap,
}: {
  duLieu: IDuLieuThuNhap;
  coThuNhap: boolean;
}) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);

  const chiSo = chiSoThang(thangHienTaiIso());
  const nam = namCuaChiSo(chiSo);
  const thang = (chiSo % 12) + 1;
  const thongKe = useMemo(() => thongKeThuNhap(duLieu, nam), [duLieu, nam]);
  const tongThang = (chiSoThangTinh: number) => {
    const item = duLieu.theoThang.get(chiSoThangTinh);
    return item ? item.luong + item.khac : 0;
  };
  const thangNay = tongThang(chiSo);
  const thangTruoc = tongThang(chiSo - 1);
  // Bằng tháng trước (0%) => không hiện
  const soVoiThangTruoc = thangTruoc ? phanTramThayDoi(thangNay, thangTruoc) : 0;

  const dsDong: IDongThuNhap[] = !coThuNhap
    ? []
    : [
        {
          key: 'thang',
          icon: 'calendar-outline',
          tieuDe: `Tháng ${thang}`,
          moTa: 'Lương + ngoài lương',
          soTien: thangNay,
          thayDoi: soVoiThangTruoc ? { phanTram: soVoiThangTruoc, nhan: 'so tháng trước' } : null,
        },
        {
          key: 'nam',
          icon: 'stats-chart-outline',
          tieuDe: `Năm ${nam}`,
          moTa: `Từ tháng 1 đến tháng ${thang}`,
          soTien: thongKe.tong,
          thayDoi:
            thongKe.soVoiNamTruoc !== null
              ? { phanTram: thongKe.soVoiNamTruoc, nhan: 'cùng kỳ' }
              : null,
        },
      ];

  return (
    <VStack className="gap-2">
      <Text className="font-semibold">Thu nhập</Text>
      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {dsDong.map((dong, index) => (
          <Pressable
            key={dong.key}
            accessibilityRole="button"
            accessibilityLabel={`Thu nhập ${dong.tieuDe.toLowerCase()}`}
            onPress={() => navigation.navigate(SCREENS_NAME.INCOME_STATISTICS)}
            className={`flex-row items-center gap-3 py-3 active:opacity-60 ${
              index ? 'border-t border-border' : ''
            }`}
          >
            <Box className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Ionicon name={dong.icon} size={22} color={theme.PRIMARY} />
            </Box>

            <VStack className="flex-1">
              <Text className="font-semibold">{dong.tieuDe}</Text>
              <Text size="xs" className="text-muted-foreground">
                {dong.moTa}
              </Text>
            </VStack>

            <VStack className="items-end">
              <Text className="font-semibold">{formatSoTien(dong.soTien, hien)}</Text>
              {dong.thayDoi && (
                <Text size="xs" className="text-muted-foreground">
                  <Text size="xs" className={mauThayDoi(dong.thayDoi.phanTram)}>
                    {formatPhanTram(dong.thayDoi.phanTram)}
                  </Text>{' '}
                  {dong.thayDoi.nhan}
                </Text>
              )}
            </VStack>
            <Ionicon name="chevron-forward" size={16} color={theme.TEXT_TERNARY} />
          </Pressable>
        ))}
        <PaydayCountdown coVachTren={dsDong.length > 0} />
      </VStack>
    </VStack>
  );
}
