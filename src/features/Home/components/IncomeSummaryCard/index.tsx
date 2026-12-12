import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import WorkCard from 'src/features/Work/components/WorkCard';
import { hienLuongAtom } from 'src/features/Work/services';
import type { IDuLieuThuNhap } from 'src/features/Work/services/Income.type';
import {
  chiSoThang,
  formatLuong,
  formatPhanTram,
  phanTramThayDoi,
  thangHienTaiIso,
} from 'src/features/Work/utils';
import { namCuaChiSo, thongKeThuNhap } from 'src/features/Work/utils/income';

/** Màu % thay đổi: tăng xanh, giảm đỏ */
const mauThayDoi = (phanTram: number) =>
  phanTram > 0 ? 'text-success-green' : phanTram < 0 ? 'text-destructive' : 'text-muted-foreground';

/**
 * @component
 * @description Thẻ "Thu nhập" ở Trang chủ: thu nhập tháng này (lương + ngoài lương) so với tháng
 * trước, tổng năm nay so cùng kỳ năm trước. Chạm => Thống kê thu nhập
 */
export default function IncomeSummaryCard({ duLieu }: { duLieu: IDuLieuThuNhap }) {
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);

  const chiSo = chiSoThang(thangHienTaiIso());
  const nam = namCuaChiSo(chiSo);
  const thongKe = useMemo(() => thongKeThuNhap(duLieu, nam), [duLieu, nam]);
  const tongThang = (thang: number) => {
    const item = duLieu.theoThang.get(thang);
    return item ? item.luong + item.khac : 0;
  };
  const thangNay = tongThang(chiSo);
  const thangTruoc = tongThang(chiSo - 1);
  const soVoiThangTruoc = thangTruoc ? phanTramThayDoi(thangNay, thangTruoc) : null;

  return (
    <WorkCard
      icon="wallet-outline"
      title="Thu nhập"
      onPress={() => navigation.navigate(SCREENS_NAME.INCOME_STATISTICS)}
    >
      <VStack className="mt-1 gap-1">
        <HStack className="flex-wrap items-baseline gap-x-2">
          <Text size="sm" className="text-muted-foreground">
            Tháng {(chiSo % 12) + 1}:
          </Text>
          <Text className="font-semibold">{formatLuong(thangNay, hien)}</Text>
          {soVoiThangTruoc !== null && soVoiThangTruoc !== 0 && (
            <Text size="sm" className={`font-medium ${mauThayDoi(soVoiThangTruoc)}`}>
              {formatPhanTram(soVoiThangTruoc)}
              <Text size="sm" className="font-normal text-muted-foreground">
                {' '}
                so tháng trước
              </Text>
            </Text>
          )}
        </HStack>
        <HStack className="flex-wrap items-baseline gap-x-2">
          <Text size="sm" className="text-muted-foreground">
            Năm {nam}:
          </Text>
          <Text size="sm" className="font-semibold">
            {formatLuong(thongKe.tong, hien)}
          </Text>
          {thongKe.soVoiNamTruoc !== null && (
            <Text size="sm" className={`font-medium ${mauThayDoi(thongKe.soVoiNamTruoc)}`}>
              {formatPhanTram(thongKe.soVoiNamTruoc)}
              <Text size="sm" className="font-normal text-muted-foreground">
                {' '}
                cùng kỳ
              </Text>
            </Text>
          )}
        </HStack>
      </VStack>
    </WorkCard>
  );
}
