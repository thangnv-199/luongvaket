import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import { IVangNamGiu } from '../../hooks/useDanhMucVang';
import { ELOAI_VANG, LOAI_VANG_THEO_MA } from '../../services';
import { formatGia } from '../../utils/gold';

/**
 * @component
 * @description Giá tự nhập: loại vàng đang giữ mà bảng giá PNJ không có (vd. Vàng khác) hoặc chưa
 * lấy được giá. Mỗi loại 1 dòng giá mua vào hiện tại + nút nhập / sửa giá. Không có loại nào => ẩn
 */
export default function ManualPriceList({ dsDangGiu }: { dsDangGiu: IVangNamGiu[] }) {
  const navigation = useAppNavigation();
  const dsCanNhap = dsDangGiu.filter(
    (item) => !LOAI_VANG_THEO_MA[item.maSanPham as ELOAI_VANG]?.maPnj || !item.gia
  );
  if (!dsCanNhap.length) return null;

  return (
    <VStack space="sm">
      <Text className="font-semibold">Giá tự nhập</Text>
      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {dsCanNhap.map((item, index) => {
          const ma = item.maSanPham as ELOAI_VANG;
          return (
            <HStack
              key={ma}
              className={`items-center gap-3 py-2.5 ${index ? 'border-t border-border' : ''}`}
            >
              <VStack className="flex-1">
                <Text size="sm">{LOAI_VANG_THEO_MA[ma]?.tenNgan ?? ma}</Text>
                <Text size="xs" className="text-muted-foreground">
                  {item.gia
                    ? `Mua vào ${formatGia(item.gia.giaMuaVao)}đ/chỉ`
                    : 'Chưa có giá, đang tạm tính bằng giá vốn'}
                </Text>
              </VStack>
              <Pressable
                accessibilityRole="button"
                hitSlop={6}
                onPress={() => navigation.navigate(SCREENS_NAME.GOLD_PRICE_FORM, { maSanPham: ma })}
                className="rounded-full border border-border px-3 py-1.5 active:opacity-60"
              >
                <Text size="sm" className="font-medium text-primary">
                  {item.gia ? 'Sửa giá' : 'Nhập giá'}
                </Text>
              </Pressable>
            </HStack>
          );
        })}
      </VStack>
    </VStack>
  );
}
