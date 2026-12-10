import { CommonActions } from '@react-navigation/native';
import { useAtomValue } from 'jotai';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { soNguoiPhuThuocAtom, VUNG_LUONG_LABEL, vungLuongAtom } from '../../services';

export interface ICalculationSettingSummaryProps {
  /** Hiện vùng lương chung */
  vung?: boolean;
  /** Hiện số người phụ thuộc */
  nguoiPhuThuoc?: boolean;
  /** Gọi trước khi chuyển sang tab Tài khoản (vd. đóng modal) */
  onTruocKhiDoi?: () => void;
}

/**
 * @component
 * @description Dòng tóm tắt cài đặt tính toán dùng chung (vùng lương chung, số người phụ thuộc).
 * Chỉ xem: đổi ở tab Tài khoản > Tính toán (bấm để chuyển sang)
 */
export default function CalculationSettingSummary({
  vung: hienVung = true,
  nguoiPhuThuoc: hienNguoiPhuThuoc = true,
  onTruocKhiDoi,
}: ICalculationSettingSummaryProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const vung = useAtomValue(vungLuongAtom);
  const soNguoiPhuThuoc = useAtomValue(soNguoiPhuThuocAtom);

  const noiDung = [
    hienVung && VUNG_LUONG_LABEL[vung],
    hienNguoiPhuThuoc && `${soNguoiPhuThuoc} người phụ thuộc`,
  ]
    .filter(Boolean)
    .join(' · ');

  const doi = () => {
    onTruocKhiDoi?.();
    navigation.dispatch(
      CommonActions.navigate({
        name: SCREENS_NAME.HOME_BOTTOMS_TABS,
        params: { screen: SCREENS_NAME.ACCOUNT },
      })
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${noiDung}. Đổi ở tab Tài khoản`}
      onPress={doi}
      className="rounded-xl bg-secondary px-4 py-3 active:opacity-70"
    >
      <HStack className="items-center gap-3">
        <Ionicon name="options-outline" size={20} color={theme.PRIMARY} />
        <VStack className="flex-1">
          <Text size="sm" className="font-medium">
            {noiDung}
          </Text>
          <Text size="xs" className="text-muted-foreground">
            Cài chung ở tab Tài khoản › Tính toán
          </Text>
        </VStack>
        <Text size="sm" className="font-medium text-primary">
          Đổi
        </Text>
      </HStack>
    </Pressable>
  );
}
