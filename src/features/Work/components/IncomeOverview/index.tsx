import { useAtomValue } from 'jotai';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom, IThongKeThuNhap } from '../../services';
import { formatLuong, formatPhanTram } from '../../utils';

interface IIncomeOverviewProps {
  thongKe: IThongKeThuNhap;
  /** null = toàn bộ */
  nam: number | null;
  laNamNay: boolean;
}

const ChiSo = ({ giaTri, nhan }: { giaTri: string; nhan: string }) => (
  <VStack className="flex-1 items-center gap-0.5">
    <Text size="lg" className="text-center font-semibold text-primary">
      {giaTri}
    </Text>
    <Text size="xs" className="text-center text-muted-foreground">
      {nhan}
    </Text>
  </VStack>
);

/**
 * @component
 * @description Tổng quan thu nhập của kỳ: tổng, bình quân tháng, lương / ngoài lương, so với năm
 * trước; cảnh báo tháng đã đi làm nhưng chưa nhập mức lương (bấm => màn Nơi làm việc)
 */
export default function IncomeOverview({ thongKe, nam, laNamNay }: IIncomeOverviewProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hienLuong = useAtomValue(hienLuongAtom);
  const { soVoiNamTruoc } = thongKe;

  return (
    <VStack space="sm">
      <VStack className="gap-3 rounded-2xl bg-primary/10 p-4">
        <HStack className="items-start">
          <ChiSo
            giaTri={formatLuong(thongKe.tong, hienLuong)}
            nhan={nam === null ? 'Tổng thu nhập từ trước tới nay' : `Tổng thu nhập ${nam}`}
          />
          <ChiSo
            giaTri={formatLuong(thongKe.binhQuanThang, hienLuong)}
            nhan={`Bình quân/tháng (${thongKe.soThangCoThuNhap} tháng)`}
          />
        </HStack>
        <HStack className="items-start">
          <ChiSo giaTri={formatLuong(thongKe.tongLuong, hienLuong)} nhan="Lương" />
          <ChiSo giaTri={formatLuong(thongKe.tongKhac, hienLuong)} nhan="Ngoài lương" />
        </HStack>

        {soVoiNamTruoc !== null && (
          <Text size="sm" className="text-center text-muted-foreground">
            <Text
              size="sm"
              className={`font-semibold ${
                soVoiNamTruoc > 0
                  ? 'text-success-green'
                  : soVoiNamTruoc < 0
                  ? 'text-destructive'
                  : 'text-muted-foreground'
              }`}
            >
              {formatPhanTram(soVoiNamTruoc)}
            </Text>{' '}
            {laNamNay ? 'so với cùng kỳ năm trước' : 'so với năm trước'}
          </Text>
        )}
      </VStack>

      {thongKe.soThangThieuLuong > 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate(SCREENS_NAME.WORKPLACE_LIST)}
          className="flex-row items-center gap-2 rounded-xl bg-secondary px-4 py-3 active:opacity-70"
        >
          <Ionicon name="alert-circle-outline" size={20} color={theme.WARNING} />
          <Text size="sm" className="flex-1">
            {thongKe.soThangThieuLuong} tháng đã đi làm nhưng chưa nhập mức lương nên chưa được
            tính. Bấm để bổ sung.
          </Text>
          <Ionicon name="chevron-forward" size={18} color={theme.TEXT_TERNARY} />
        </Pressable>
      )}
    </VStack>
  );
}
