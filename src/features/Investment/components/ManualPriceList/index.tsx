import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import { INamGiuDinhGia } from '../../hooks/useDanhMuc';
import { ICauHinhDauTu, laySanPham, tenSanPham } from '../../services';
import { formatDonGia } from '../../utils/common';

interface IManualPriceListProps {
  cauHinh: ICauHinhDauTu;
  dsDangGiu: INamGiuDinhGia[];
}

/**
 * @component
 * @description Giá tự nhập: sản phẩm đang giữ mà nguồn giá tự động không có (vd. Vàng khác, Bạc
 * khác) hoặc chưa lấy được giá. Mỗi sản phẩm 1 dòng giá mua vào hiện tại + nút nhập / sửa giá.
 * Không có sản phẩm nào => ẩn
 */
export default function ManualPriceList({ cauHinh, dsDangGiu }: IManualPriceListProps) {
  const navigation = useAppNavigation();
  const dsCanNhap = dsDangGiu.filter(
    (item) => !laySanPham(cauHinh, item.maSanPham)?.maNguon || !item.gia
  );
  if (!dsCanNhap.length) return null;

  return (
    <VStack space="sm">
      <Text className="font-semibold">Giá tự nhập</Text>
      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {dsCanNhap.map((item, index) => (
          <HStack
            key={item.maSanPham}
            className={`items-center gap-3 py-2.5 ${index ? 'border-t border-border' : ''}`}
          >
            <VStack className="flex-1">
              <Text size="sm">{tenSanPham(cauHinh, item.maSanPham)}</Text>
              <Text size="xs" className="text-muted-foreground">
                {item.gia
                  ? `${cauHinh.motGia ? 'Giá' : 'Mua vào'} ${formatDonGia(
                      item.gia.giaMuaVao,
                      cauHinh,
                      item.maSanPham
                    )}`
                  : 'Chưa có giá, đang tạm tính bằng giá vốn'}
              </Text>
            </VStack>
            <Pressable
              accessibilityRole="button"
              hitSlop={6}
              onPress={() =>
                navigation.navigate(SCREENS_NAME.ASSET_PRICE_FORM, {
                  loaiTaiSan: cauHinh.loaiTaiSan,
                  maSanPham: item.maSanPham,
                })
              }
              className="rounded-full border border-border px-3 py-1.5 active:opacity-60"
            >
              <Text size="sm" className="font-medium text-primary">
                {item.gia ? 'Sửa giá' : 'Nhập giá'}
              </Text>
            </Pressable>
          </HStack>
        ))}
      </VStack>
    </VStack>
  );
}
