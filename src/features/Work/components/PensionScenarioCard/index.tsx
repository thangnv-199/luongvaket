import { useAtomValue } from 'jotai';
import { ReactNode } from 'react';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { hienLuongAtom, IKichBanLuongHuu, SO_NAM_DONG_TOI_THIEU_HUU } from '../../services';
import { formatSoTien, formatSoThang } from '../../utils';
import { formatTyLe } from '../../utils/pension';

interface IPensionScenarioCardProps {
  tieuDe: string;
  moTa: string;
  kichBan: IKichBanLuongHuu;
  /** Kịch bản chính => nền nổi bật */
  noiBat?: boolean;
}

const Dong = ({ nhan, children }: { nhan: string; children: ReactNode }) => (
  <HStack className="items-start gap-3">
    <Text size="sm" className="flex-1 text-muted-foreground">
      {nhan}
    </Text>
    <Text size="sm" className="text-right font-medium">
      {children}
    </Text>
  </HStack>
);

/**
 * @component
 * @description 1 kịch bản ước tính lương hưu: lương hưu/tháng (hoặc chưa đủ điều kiện + số tháng
 * còn thiếu), thời gian đóng, tỷ lệ hưởng, bình quân lương đóng, trợ cấp 1 lần nếu đóng vượt
 */
export default function PensionScenarioCard({
  tieuDe,
  moTa,
  kichBan,
  noiBat,
}: IPensionScenarioCardProps) {
  const hienLuong = useAtomValue(hienLuongAtom);

  return (
    <VStack className={`gap-3 rounded-2xl p-4 ${noiBat ? 'bg-primary/10' : 'bg-secondary'}`}>
      <VStack>
        <Text className="font-semibold">{tieuDe}</Text>
        <Text size="xs" className="text-muted-foreground">
          {moTa}
        </Text>
      </VStack>

      {kichBan.luongHuu !== null ? (
        <VStack className="gap-0.5">
          <Text size="2xl" className="font-semibold text-primary">
            {formatSoTien(kichBan.luongHuu, hienLuong)}
            <Text size="sm" className="font-normal text-muted-foreground">
              {' '}
              /tháng
            </Text>
          </Text>
          {kichBan.theoMucThamChieu && (
            <Text size="xs" className="text-muted-foreground">
              Tính ra thấp hơn mức tham chiếu nên được nâng lên bằng mức tham chiếu
            </Text>
          )}
        </VStack>
      ) : (
        <VStack className="gap-0.5">
          <Text size="lg" className="font-semibold text-destructive">
            Chưa đủ điều kiện hưởng lương hưu
          </Text>
          <Text size="xs" className="text-muted-foreground">
            Cần đóng đủ {SO_NAM_DONG_TOI_THIEU_HUU} năm, còn thiếu{' '}
            {formatSoThang(kichBan.soThangConThieu)}
          </Text>
        </VStack>
      )}

      <VStack className="gap-2">
        <Dong nhan="Thời gian đóng">
          {formatSoThang(kichBan.soThangDong)} (tính {String(kichBan.soNamTinh).replace('.', ',')}{' '}
          năm)
        </Dong>
        {kichBan.tyLe !== null && <Dong nhan="Tỷ lệ hưởng">{formatTyLe(kichBan.tyLe)}</Dong>}
        <Dong nhan="Bình quân lương đóng">{formatSoTien(kichBan.mucBinhQuan, hienLuong)}</Dong>
        {kichBan.troCapMotLan > 0 && (
          <Dong
            nhan={`Trợ cấp 1 lần (đóng vượt ${String(kichBan.soNamVuot).replace('.', ',')} năm)`}
          >
            {formatSoTien(kichBan.troCapMotLan, hienLuong)}
          </Dong>
        )}
      </VStack>
    </VStack>
  );
}
