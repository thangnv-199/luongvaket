import { useAtomValue } from 'jotai';
import { useState } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { hienLuongAtom, ICotThuNhap } from '../../services';
import { formatSoTien } from '../../utils';
import { formatTienRutGon } from '../../utils/income';

interface IIncomeBarChartProps {
  cot: ICotThuNhap[];
  /** Cột chọn sẵn khi mở (vd. tháng hiện tại). Đổi kỳ => truyền key mới để chọn lại */
  chonBanDau: number;
  /** Có => hiện nút "Xem chi tiết năm ..." cho cột đang chọn (dùng ở chế độ Toàn bộ) */
  onXemChiTietNam?: (nam: number) => void;
}

const CHIEU_CAO = 140;

const ChuThich = ({ className, nhan }: { className: string; nhan: string }) => (
  <HStack className="items-center gap-1.5">
    <Box className={`h-2.5 w-2.5 rounded-sm ${className}`} />
    <Text size="xs" className="text-muted-foreground">
      {nhan}
    </Text>
  </HStack>
);

/**
 * @component
 * @description Biểu đồ cột chồng lương + ngoài lương (theo tháng của 1 năm hoặc theo năm). Bấm 1 cột
 * để xem số tiền của cột đó (chế độ Toàn bộ: kèm nút xem chi tiết năm đó). Ẩn lương => vẫn vẽ cột (tỷ lệ) nhưng ẩn số tiền
 */
export default function IncomeBarChart({ cot, chonBanDau, onXemChiTietNam }: IIncomeBarChartProps) {
  const theme = useAppTheme();
  const hienLuong = useAtomValue(hienLuongAtom);
  const [chon, setChon] = useState(chonBanDau);

  const max = Math.max(...cot.map((item) => item.luong + item.khac), 0);
  const dangChon = cot[chon];
  // Nhiều năm thì rút gọn nhãn "2025" => "'25" cho vừa
  const rutGonNhan = cot.length > 8;

  if (!max) {
    return (
      <Box className="items-center rounded-2xl bg-secondary p-6">
        <Text size="sm" className="text-muted-foreground">
          Chưa có thu nhập trong kỳ này
        </Text>
      </Box>
    );
  }

  return (
    <VStack className="gap-3 rounded-2xl bg-secondary p-4">
      {!!dangChon && (
        <VStack className="gap-0.5">
          <HStack className="items-baseline justify-between">
            <Text size="sm" className="text-muted-foreground">
              {dangChon.tieuDe}
            </Text>
            <Text className="font-semibold">
              {formatSoTien(dangChon.luong + dangChon.khac, hienLuong)}
            </Text>
          </HStack>
          <Text size="xs" className="text-right text-muted-foreground">
            Lương {formatSoTien(dangChon.luong, hienLuong)} · Ngoài lương{' '}
            {formatSoTien(dangChon.khac, hienLuong)}
          </Text>
          {!!onXemChiTietNam && (
            <Pressable
              accessibilityRole="button"
              onPress={() => onXemChiTietNam(dangChon.nam)}
              className="mt-1 flex-row items-center gap-1 self-end active:opacity-60"
            >
              <Text size="sm" className="font-medium text-primary">
                Xem chi tiết năm {dangChon.nam}
              </Text>
              <Ionicon name="chevron-forward" size={16} color={theme.PRIMARY} />
            </Pressable>
          )}
        </VStack>
      )}

      <VStack className="gap-1">
        {hienLuong && (
          <Text size="xs" className="text-muted-foreground">
            Cao nhất {formatTienRutGon(max)}
          </Text>
        )}
        <HStack className="items-end gap-1" style={{ height: CHIEU_CAO }}>
          {cot.map((item, index) => {
            const tong = item.luong + item.khac;
            return (
              <Pressable
                key={item.nhan}
                accessibilityRole="button"
                accessibilityLabel={`${item.tieuDe}: ${formatSoTien(tong, hienLuong)}`}
                onPress={() => setChon(index)}
                className={`h-full flex-1 justify-end ${
                  index === chon ? 'opacity-100' : 'opacity-50'
                }`}
              >
                {item.khac > 0 && (
                  <Box
                    className="rounded-t bg-success-green"
                    style={{ height: (item.khac / max) * CHIEU_CAO }}
                  />
                )}
                {item.luong > 0 && (
                  <Box
                    className={`bg-primary ${item.khac > 0 ? '' : 'rounded-t'}`}
                    style={{ height: (item.luong / max) * CHIEU_CAO }}
                  />
                )}
              </Pressable>
            );
          })}
        </HStack>
        <HStack className="gap-1">
          {cot.map((item, index) => (
            <Text
              key={item.nhan}
              size="2xs"
              numberOfLines={1}
              className={`flex-1 text-center ${
                index === chon ? 'font-semibold text-foreground' : 'text-muted-foreground'
              }`}
            >
              {rutGonNhan ? `'${item.nhan.slice(-2)}` : item.nhan}
            </Text>
          ))}
        </HStack>
      </VStack>

      <HStack className="justify-center gap-4">
        <ChuThich className="bg-primary" nhan="Lương" />
        <ChuThich className="bg-success-green" nhan="Ngoài lương" />
      </HStack>
    </VStack>
  );
}
