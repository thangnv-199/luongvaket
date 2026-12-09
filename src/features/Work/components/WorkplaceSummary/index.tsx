import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { ITomTatCongViec } from '../../services';
import { formatSoThang } from '../../utils';

interface IWorkplaceSummaryProps {
  tomTat: ITomTatCongViec;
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
 * @description Tóm tắt đầu màn Nơi làm việc: tổng thời gian đi làm, số công ty, nơi làm lâu nhất
 */
export default function WorkplaceSummary({ tomTat }: IWorkplaceSummaryProps) {
  return (
    <VStack className="gap-3 rounded-2xl bg-primary/10 p-4">
      <HStack className="items-start">
        <ChiSo giaTri={formatSoThang(tomTat.tongSoThang)} nhan="Tổng thời gian đi làm" />
        <ChiSo giaTri={String(tomTat.soCongTy)} nhan="Công ty" />
      </HStack>
      {!!tomTat.lauNhat && tomTat.soCongTy > 1 && (
        <Text size="sm" className="text-center text-muted-foreground">
          Làm lâu nhất ở <Text className="font-medium">{tomTat.lauNhat.tenCongTy}</Text> (
          {formatSoThang(tomTat.lauNhat.soThang)})
        </Text>
      )}
    </VStack>
  );
}
