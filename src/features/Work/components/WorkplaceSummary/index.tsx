import { useAtomValue } from 'jotai';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { hienLuongAtom, ITomTatCongViec, ITomTatLuong, LOAI_LUONG_LABEL } from '../../services';
import { formatLuong, formatPhanTram, formatSoThang } from '../../utils';

interface IWorkplaceSummaryProps {
  tomTat: ITomTatCongViec;
  tomTatLuong: ITomTatLuong;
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
 * @description Tóm tắt đầu màn Nơi làm việc: tổng thời gian đi làm, số công ty, nơi làm lâu nhất,
 * lương hiện tại + % tăng so với mức lương đầu tiên
 */
export default function WorkplaceSummary({ tomTat, tomTatLuong }: IWorkplaceSummaryProps) {
  const hienLuong = useAtomValue(hienLuongAtom);
  const { hienTai, phanTramTang } = tomTatLuong;

  return (
    <VStack className="gap-3 rounded-2xl bg-primary/10 p-4">
      <HStack className="items-start">
        <ChiSo giaTri={formatSoThang(tomTat.tongSoThang)} nhan="Tổng thời gian đi làm" />
        <ChiSo giaTri={String(tomTat.soCongTy)} nhan="Công ty" />
      </HStack>

      {!!hienTai && (
        <HStack className="items-start">
          <ChiSo
            giaTri={formatLuong(hienTai.soTien, hienLuong)}
            nhan={`Lương hiện tại (${LOAI_LUONG_LABEL[hienTai.loai]})`}
          />
          {phanTramTang !== null && (
            <ChiSo giaTri={formatPhanTram(phanTramTang)} nhan="So với mức lương đầu tiên" />
          )}
        </HStack>
      )}

      {!!tomTat.lauNhat && tomTat.soCongTy > 1 && (
        <Text size="sm" className="text-center text-muted-foreground">
          Làm lâu nhất ở <Text className="font-medium">{tomTat.lauNhat.tenCongTy}</Text> (
          {formatSoThang(tomTat.lauNhat.soThang)})
        </Text>
      )}
    </VStack>
  );
}
