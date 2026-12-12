import { useAtomValue } from 'jotai';
import { useState } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { Button, ButtonText } from 'src/components/ui/button';
import {
  hienLuongAtom,
  IBhxhMotLan,
  ITienDaDong,
  ITienDongBen,
  ITroCapThatNghiep,
} from '../../services';
import { formatSoTien } from '../../utils';
import ContributionFormulaModal from '../ContributionFormulaModal';
import OneTimeWithdrawalModal from '../OneTimeWithdrawalModal';
import UnemploymentBenefitModal from '../UnemploymentBenefitModal';

interface IContributionAmountSummaryProps {
  tienDaDong: ITienDaDong;
  /** null = chưa có mức đóng nào => ẩn nút rút 1 lần */
  bhxhMotLan: IBhxhMotLan | null;
  /** null = chưa có mức đóng nào => ẩn nút trợ cấp thất nghiệp */
  troCapThatNghiep: ITroCapThatNghiep | null;
}

const DongBen = ({ nhan, ben, hien }: { nhan: string; ben: ITienDongBen; hien: boolean }) => (
  <VStack className="gap-0.5">
    <HStack className="items-center">
      <Text className="flex-1">{nhan}</Text>
      <Text className="font-semibold">{formatSoTien(ben.tong, hien)}</Text>
    </HStack>
    <Text size="xs" className="text-muted-foreground">
      BHXH {formatSoTien(ben.bhxh, hien)} · BHYT {formatSoTien(ben.bhyt, hien)} · BHTN{' '}
      {formatSoTien(ben.bhtn, hien)}
    </Text>
  </VStack>
);

/**
 * @component
 * @description Mục "Tiền đã đóng" ở màn BHXH: phần bạn đóng, phần công ty đóng, tổng (ước tính).
 * Icon info mở modal công thức, nút "Rút BHXH một lần" / "Trợ cấp thất nghiệp" mở modal ước
 * tính. Số tiền ẩn/hiện theo nút mắt
 */
export default function ContributionAmountSummary({
  tienDaDong,
  bhxhMotLan,
  troCapThatNghiep,
}: IContributionAmountSummaryProps) {
  const theme = useAppTheme();
  const hien = useAtomValue(hienLuongAtom);
  const [hienCongThuc, setHienCongThuc] = useState(false);
  const [hienRutMotLan, setHienRutMotLan] = useState(false);
  const [hienTroCap, setHienTroCap] = useState(false);
  const { nguoiLaoDong, congTy, tong, soThangDaTinh, soThangThieuMucDong } = tienDaDong;

  return (
    <VStack space="sm">
      <HStack className="items-center gap-1.5">
        <Text className="font-semibold text-muted-foreground">Tiền đã đóng (ước tính)</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xem cách tính tiền đã đóng"
          hitSlop={8}
          onPress={() => setHienCongThuc(true)}
          className="active:opacity-60"
        >
          <Ionicon name="information-circle-outline" size={20} color={theme.PRIMARY} />
        </Pressable>
      </HStack>

      <VStack className="gap-3 rounded-xl bg-secondary px-4 py-3">
        {soThangDaTinh === 0 ? (
          <Text size="sm" className="text-muted-foreground">
            Nhập mức lương đóng cho từng giai đoạn (mở giai đoạn trong Quá trình đóng) để tính.
          </Text>
        ) : (
          <>
            <DongBen nhan="Bạn đóng" ben={nguoiLaoDong} hien={hien} />
            <DongBen nhan="Công ty đóng cho bạn" ben={congTy} hien={hien} />
            <Divider className="opacity-50" />
            <HStack className="items-center">
              <Text className="flex-1 font-semibold">Tổng cộng</Text>
              <Text size="lg" className="font-semibold text-primary">
                {formatSoTien(tong, hien)}
              </Text>
            </HStack>
          </>
        )}
        {soThangThieuMucDong > 0 && (
          <Text size="sm" className="text-point-orange">
            {soThangThieuMucDong} tháng chưa có mức lương đóng nên chưa được tính
          </Text>
        )}
      </VStack>

      {!!bhxhMotLan && (
        <Button
          variant="outline"
          className="h-11 border-primary"
          onPress={() => setHienRutMotLan(true)}
        >
          <Ionicon name="wallet-outline" size={18} color={theme.PRIMARY} />
          <ButtonText className="text-primary">Ước tính rút BHXH một lần</ButtonText>
        </Button>
      )}

      {!!troCapThatNghiep && (
        <Button
          variant="outline"
          className="h-11 border-primary"
          onPress={() => setHienTroCap(true)}
        >
          <Ionicon name="briefcase-outline" size={18} color={theme.PRIMARY} />
          <ButtonText className="text-primary">Ước tính trợ cấp thất nghiệp</ButtonText>
        </Button>
      )}

      <ContributionFormulaModal visible={hienCongThuc} onClose={() => setHienCongThuc(false)} />
      {!!bhxhMotLan && (
        <OneTimeWithdrawalModal
          visible={hienRutMotLan}
          onClose={() => setHienRutMotLan(false)}
          data={bhxhMotLan}
        />
      )}
      {!!troCapThatNghiep && (
        <UnemploymentBenefitModal
          visible={hienTroCap}
          onClose={() => setHienTroCap(false)}
          data={troCapThatNghiep}
        />
      )}
    </VStack>
  );
}
