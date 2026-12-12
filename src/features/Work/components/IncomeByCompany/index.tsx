import { useAtomValue } from 'jotai';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { hienLuongAtom, IThuNhapCongTy } from '../../services';
import { formatSoTien } from '../../utils';

interface IIncomeByCompanyProps {
  theoCongTy: IThuNhapCongTy[];
}

/**
 * @component
 * @description Thu nhập theo công ty trong kỳ (lương + ngoài lương gắn với công ty): số tiền, % trên
 * tổng, thanh ngang. Ngoài lương không gắn nơi làm việc gom vào 1 dòng
 */
export default function IncomeByCompany({ theoCongTy }: IIncomeByCompanyProps) {
  const hienLuong = useAtomValue(hienLuongAtom);

  if (!theoCongTy.length) return null;

  return (
    <VStack space="sm">
      <Text className="font-semibold text-muted-foreground">Theo công ty</Text>
      <VStack className="gap-3 rounded-2xl bg-secondary p-4">
        {theoCongTy.map((item) => (
          <VStack key={item.tenCongTy} className="gap-1">
            <HStack className="items-baseline gap-2">
              <Text numberOfLines={1} className="flex-1 font-medium">
                {item.tenCongTy}
              </Text>
              <Text size="sm">{formatSoTien(item.soTien, hienLuong)}</Text>
              <Text size="sm" className="w-10 text-right text-muted-foreground">
                {item.phanTram}%
              </Text>
            </HStack>
            <Box className="h-1.5 overflow-hidden rounded-full bg-primary/15">
              <Box
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.max(item.phanTram, 1)}%` }}
              />
            </Box>
          </VStack>
        ))}
      </VStack>
    </VStack>
  );
}
