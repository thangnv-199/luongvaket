import { useAtomValue } from 'jotai';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { isoSangNgayHienThi } from 'src/features/Account/utils';
import { hienLuongAtom, IThongTinBhxh } from '../../services';
import {
  formatMaSoBhxh,
  moTaTrangThaiTheBhyt,
  trangThaiTheBhyt,
} from '../../utils/socialInsurance';

interface IInsuranceInfoSectionProps {
  thongTin: IThongTinBhxh | null | undefined;
}

interface IDongProps {
  nhan: string;
  giaTri: string;
  canhBao?: string;
  /** Cảnh báo màu đỏ (mặc định cam) */
  nghiemTrong?: boolean;
}

const Dong = ({ nhan, giaTri, canhBao, nghiemTrong }: IDongProps) => (
  <HStack className="items-start gap-3 py-1">
    <Text className="w-[120px] text-muted-foreground">{nhan}</Text>
    <VStack className="flex-1">
      <Text className="font-medium">{giaTri}</Text>
      {!!canhBao && (
        <Text size="sm" className={nghiemTrong ? 'text-destructive' : 'text-point-orange'}>
          {canhBao}
        </Text>
      )}
    </VStack>
  </HStack>
);

/**
 * @component
 * @description Mục "Sổ BHXH & thẻ BHYT": mã số (che theo nút mắt), nơi KCB ban đầu, hạn thẻ.
 * Bấm để sửa
 */
export default function InsuranceInfoSection({ thongTin }: IInsuranceInfoSectionProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);
  const theBhyt = trangThaiTheBhyt(thongTin?.hanTheBhyt);
  const coDuLieu = !!(thongTin?.maSoBhxh || thongTin?.noiKcbBanDau || thongTin?.hanTheBhyt);

  return (
    <VStack space="sm">
      <Text className="font-semibold text-muted-foreground">Sổ BHXH & thẻ BHYT</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sửa thông tin sổ BHXH và thẻ BHYT"
        onPress={() => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_INFO_FORM)}
        className="flex-row items-center gap-2 rounded-xl bg-secondary px-4 py-3 active:opacity-70"
      >
        {coDuLieu ? (
          <VStack className="flex-1">
            {!!thongTin?.maSoBhxh && (
              <Dong nhan="Mã số BHXH" giaTri={formatMaSoBhxh(thongTin.maSoBhxh, hien)} />
            )}
            {!!thongTin?.noiKcbBanDau && (
              <Dong nhan="Nơi KCB ban đầu" giaTri={thongTin.noiKcbBanDau} />
            )}
            {!!thongTin?.hanTheBhyt && (
              <Dong
                nhan="Hạn thẻ BHYT"
                giaTri={isoSangNgayHienThi(thongTin.hanTheBhyt)}
                canhBao={theBhyt ? moTaTrangThaiTheBhyt(theBhyt) : undefined}
                nghiemTrong={theBhyt?.hetHan}
              />
            )}
          </VStack>
        ) : (
          <HStack className="flex-1 items-center gap-2">
            <Ionicon name="add-circle-outline" size={20} color={theme.PRIMARY} />
            <Text className="font-medium text-primary">Thêm mã số BHXH, thẻ BHYT</Text>
          </HStack>
        )}
        <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
      </Pressable>
    </VStack>
  );
}
