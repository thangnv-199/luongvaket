import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { formatSoThang } from '../../utils';
import { ITomTatBhxh, SO_NAM_DONG_TOI_THIEU_HUU } from '../../services';

interface IInsuranceSummaryProps {
  tomTat: ITomTatBhxh;
}

/**
 * @component
 * @description Tóm tắt đầu màn BHXH: tổng thời gian đã đóng + thanh tiến độ tới số năm đóng tối
 * thiểu để hưởng lương hưu
 */
export default function InsuranceSummary({ tomTat }: IInsuranceSummaryProps) {
  const { tongSoThang, phanTramMocHuu, soThangConThieu, dangDong } = tomTat;

  return (
    <VStack className="gap-3 rounded-2xl bg-primary/10 p-4">
      <VStack className="items-center gap-0.5">
        <Text size="2xl" className="font-semibold text-primary">
          {formatSoThang(tongSoThang)}
        </Text>
        <Text size="sm" className="text-muted-foreground">
          Tổng thời gian đã đóng {dangDong ? '· đang đóng' : '· đang không đóng'}
        </Text>
      </VStack>

      <VStack className="gap-1.5">
        <HStack className="items-center">
          <Text size="sm" className="flex-1 font-medium">
            Mốc {SO_NAM_DONG_TOI_THIEU_HUU} năm để hưởng lương hưu
          </Text>
          <Text size="sm" className="font-semibold text-primary">
            {phanTramMocHuu}%
          </Text>
        </HStack>
        <Box
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: phanTramMocHuu }}
          className="h-2 overflow-hidden rounded-full bg-primary/20"
        >
          <Box className="h-full rounded-full bg-primary" style={{ width: `${phanTramMocHuu}%` }} />
        </Box>
        <Text size="xs" className="text-muted-foreground">
          {soThangConThieu > 0
            ? `Còn ${formatSoThang(soThangConThieu)} nữa`
            : 'Đã đủ số năm đóng tối thiểu (còn cần đủ tuổi nghỉ hưu)'}
        </Text>
      </VStack>
    </VStack>
  );
}
