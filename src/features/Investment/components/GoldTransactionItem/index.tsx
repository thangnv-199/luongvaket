import { useAtomValue } from 'jotai';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { isoSangNgayHienThi } from 'src/features/Account/utils';
import { hienLuongAtom } from 'src/features/Work/services';
import {
  ELOAI_GIAO_DICH,
  ELOAI_VANG,
  IGiaoDichDauTu,
  LOAI_GIAO_DICH_LABEL,
  LOAI_VANG_THEO_MA,
} from '../../services';
import { formatGia, formatSoChi, formatTien } from '../../utils/gold';

/**
 * @component
 * @description 1 giao dịch mua/bán vàng: loại, số lượng × đơn giá, ngày, nơi giao dịch, thành tiền
 * (mua: + phí, bán: − phí). Bấm để sửa
 */
export default function GoldTransactionItem({
  item,
  onPress,
}: {
  item: IGiaoDichDauTu;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const hien = useAtomValue(hienLuongAtom);
  const laMua = item.loaiGiaoDich === ELOAI_GIAO_DICH.MUA;
  const thanhTien = item.soLuong * item.donGia + (laMua ? item.phi : -item.phi);
  const loai = LOAI_VANG_THEO_MA[item.maSanPham as ELOAI_VANG];
  const phu = [isoSangNgayHienThi(item.ngay), item.noiGiaoDich].filter(Boolean).join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="rounded-xl bg-secondary px-4 py-3 active:opacity-70"
    >
      <HStack className="items-center gap-3">
        <Text
          size="xs"
          className={`w-11 rounded-full py-0.5 text-center font-semibold ${
            laMua ? 'bg-primary/10 text-primary' : 'bg-background text-muted-foreground'
          }`}
        >
          {LOAI_GIAO_DICH_LABEL[item.loaiGiaoDich]}
        </Text>
        <VStack className="flex-1 gap-0.5">
          <Text className="font-medium" numberOfLines={1}>
            {loai?.tenNgan ?? item.maSanPham} · {formatSoChi(item.soLuong)}
          </Text>
          <Text size="sm" className="text-muted-foreground" numberOfLines={2}>
            {hien ? formatGia(item.donGia) : '••••••'}đ/chỉ · {phu}
          </Text>
        </VStack>
        <Text size="sm" className="font-medium">
          {formatTien(thanhTien, hien)}
        </Text>
        <Ionicon name="chevron-forward" size={18} color={theme.TEXT_TERNARY} />
      </HStack>
    </Pressable>
  );
}
