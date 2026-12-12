import { useAtomValue } from 'jotai';
import { ReactNode } from 'react';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { hienLuongAtom, IThongKeTangLuong } from '../../services';
import { formatSoTien, formatPhanTram, isoSangThangHienThi } from '../../utils';

interface ISalaryRaiseStatsProps {
  tangLuong: IThongKeTangLuong;
  /** null = toàn bộ */
  nam: number | null;
}

const Dong = ({ nhan, children }: { nhan: string; children: ReactNode }) => (
  <HStack className="items-start gap-3">
    <Text size="sm" className="w-[132px] text-muted-foreground">
      {nhan}
    </Text>
    <VStack className="flex-1 items-end">{children}</VStack>
  </HStack>
);

const mauPhanTram = (phanTram: number) =>
  phanTram > 0 ? 'text-success-green' : phanTram < 0 ? 'text-destructive' : 'text-foreground';

/**
 * @component
 * @description Thống kê tăng lương trong kỳ: số lần tăng, lần tăng nhiều nhất; 1 năm => thay đổi
 * lương đầu năm tới cuối năm, toàn bộ => tăng trung bình mỗi năm
 */
export default function SalaryRaiseStats({ tangLuong, nam }: ISalaryRaiseStatsProps) {
  const hienLuong = useAtomValue(hienLuongAtom);
  const { soLanTang, lonNhat, phanTramTang, luongDau, luongCuoi } = tangLuong;

  if (luongDau === null) return null;

  return (
    <VStack space="sm">
      <Text className="font-semibold text-muted-foreground">Tăng lương</Text>
      <VStack className="gap-3 rounded-2xl bg-secondary p-4">
        <Dong nhan="Số lần tăng lương">
          <Text className="font-medium">{soLanTang ? `${soLanTang} lần` : 'Chưa có'}</Text>
        </Dong>

        {!!lonNhat && (
          <Dong nhan="Tăng nhiều nhất">
            <Text className={`font-medium ${mauPhanTram(lonNhat.phanTram)}`}>
              {formatPhanTram(lonNhat.phanTram)}
            </Text>
            <Text size="xs" className="text-right text-muted-foreground">
              {formatSoTien(lonNhat.tu, hienLuong)} → {formatSoTien(lonNhat.den, hienLuong)}
            </Text>
            <Text size="xs" className="text-right text-muted-foreground">
              {lonNhat.doiCongTy ? 'Chuyển sang ' : ''}
              {lonNhat.tenCongTy} · {isoSangThangHienThi(lonNhat.thang)}
            </Text>
          </Dong>
        )}

        {phanTramTang !== null && luongCuoi !== null && (
          <Dong nhan={nam === null ? 'Tăng trung bình mỗi năm' : 'Đầu năm → cuối năm'}>
            <Text className={`font-medium ${mauPhanTram(phanTramTang)}`}>
              {formatPhanTram(phanTramTang)}
            </Text>
            <Text size="xs" className="text-right text-muted-foreground">
              {formatSoTien(luongDau, hienLuong)} → {formatSoTien(luongCuoi, hienLuong)}
            </Text>
          </Dong>
        )}

        <Text size="xs" className="text-muted-foreground">
          Tính trên mọi công ty: mỗi lần tổng lương tháng cao hơn tháng có lương liền trước là 1 lần
          tăng (gồm tăng lương, thăng chức và chuyển sang công ty lương cao hơn).
          {nam === null ? ' Tăng trung bình tính từ lương tháng đầu tiên tới tháng gần nhất.' : ''}
        </Text>
      </VStack>
    </VStack>
  );
}
