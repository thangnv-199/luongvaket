import { useAtomValue } from 'jotai';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { isoSangNgayHienThi } from 'src/features/Account/utils';
import { hienLuongAtom } from 'src/features/Salary/services';
import {
  ELOAI_GIAO_DICH,
  ICauHinhDauTu,
  IGiaoDichDauTu,
  LOAI_GIAO_DICH_LABEL,
  tenSanPham,
} from '../../services';
import { formatDonGia, formatSoLuong, formatTien } from '../../utils/common';

/**
 * @component
 * @description 1 giao dịch mua/bán: loại, số lượng × đơn giá, ngày, nơi giao dịch, thành tiền
 * (mua: + phí, bán: − phí). Bấm để sửa
 */
export default function TransactionItem({
  cauHinh,
  item,
  onPress,
}: {
  cauHinh: ICauHinhDauTu;
  item: IGiaoDichDauTu;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const hien = useAtomValue(hienLuongAtom);
  const laMua = item.loaiGiaoDich === ELOAI_GIAO_DICH.MUA;
  const thanhTien = item.soLuong * item.donGia + (laMua ? item.phi : -item.phi);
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
            {tenSanPham(cauHinh, item.maSanPham)} ·{' '}
            {formatSoLuong(item.soLuong, cauHinh, item.maSanPham)}
          </Text>
          <Text size="sm" className="text-muted-foreground" numberOfLines={2}>
            {formatDonGia(item.donGia, cauHinh, item.maSanPham, hien)} · {phu}
          </Text>
        </VStack>
        <Text size="sm" className="font-medium">
          {formatTien(thanhTien, hien, cauHinh.tienTe)}
        </Text>
        <Ionicon name="chevron-forward" size={18} color={theme.TEXT_TERNARY} />
      </HStack>
    </Pressable>
  );
}
