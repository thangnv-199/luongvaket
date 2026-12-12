import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { IDoanCongTy } from '../../services';
import { formatSoThang } from '../../utils';
import { namCuaChiSo } from '../../utils/income';

// Viết đầy đủ tên class để Tailwind sinh được (không ghép chuỗi động)
const MAU_DOAN = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5'];

/**
 * @component
 * @description Dải thời gian sự nghiệp: mỗi công ty 1 đoạn dài theo thời gian, khoảng nghỉ để
 * trống; năm đầu/cuối ở 2 đầu, chú thích tên công ty + thời gian bên dưới. Cùng công ty (kể cả
 * quay lại) cùng màu
 */
export default function CareerBand({ dsDoan }: { dsDoan: IDoanCongTy[] }) {
  if (!dsDoan.length) return null;

  const batDau = Math.min(...dsDoan.map((item) => item.dau));
  const ketThuc = Math.max(...dsDoan.map((item) => item.cuoi));
  const tongThang = ketThuc - batDau + 1;

  const dsTen: string[] = [];
  dsDoan.forEach((item) => !dsTen.includes(item.tenCongTy) && dsTen.push(item.tenCongTy));
  const mauCua = (ten: string) => MAU_DOAN[dsTen.indexOf(ten) % MAU_DOAN.length];

  return (
    <VStack className="gap-2">
      <Box className="h-3 overflow-hidden rounded-full bg-secondary">
        {dsDoan.map((item) => (
          <Box
            key={`${item.tenCongTy}:${item.dau}`}
            className={`absolute h-full ${mauCua(item.tenCongTy)}`}
            style={{
              left: `${((item.dau - batDau) / tongThang) * 100}%`,
              width: `${((item.cuoi - item.dau + 1) / tongThang) * 100}%`,
            }}
          />
        ))}
      </Box>
      <HStack className="justify-between">
        <Text size="xs" className="text-muted-foreground">
          {namCuaChiSo(batDau)}
        </Text>
        <Text size="xs" className="text-muted-foreground">
          {dsDoan.some((item) => item.dangLam) ? 'Nay' : namCuaChiSo(ketThuc)}
        </Text>
      </HStack>
      <HStack className="flex-wrap gap-x-4 gap-y-1">
        {dsTen.map((ten) => (
          <HStack key={ten} className="items-center gap-1.5">
            <Box className={`h-2.5 w-2.5 rounded-full ${mauCua(ten)}`} />
            <Text size="xs" className="text-muted-foreground">
              {ten} ·{' '}
              {formatSoThang(
                dsDoan
                  .filter((item) => item.tenCongTy === ten)
                  .reduce((tong, item) => tong + item.cuoi - item.dau + 1, 0)
              )}
            </Text>
          </HStack>
        ))}
      </HStack>
    </VStack>
  );
}
