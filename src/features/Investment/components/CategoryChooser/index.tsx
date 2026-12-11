import { MaterialCommunityIcon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { CAU_HINH_DAU_TU, TLoaiDauTu } from '../../services';

/**
 * @component
 * @description Màn trống tab Đầu tư (chưa chọn danh mục nào): mỗi loại tài sản 1 thẻ, bấm để thêm
 * danh mục đó vào tab
 */
export default function CategoryChooser({
  dsLoai,
  onChon,
}: {
  dsLoai: TLoaiDauTu[];
  onChon: (loai: TLoaiDauTu) => void;
}) {
  const theme = useAppTheme();

  return (
    <VStack space="md">
      <VStack className="gap-1">
        <Text size="xl" className="font-semibold">
          Bạn đầu tư gì?
        </Text>
        <Text size="sm" className="text-muted-foreground">
          Chọn loại tài sản muốn theo dõi. Có thể thêm hoặc bớt bất cứ lúc nào bằng nút ở góc trên.
        </Text>
      </VStack>
      {dsLoai.map((loai) => {
        const cauHinh = CAU_HINH_DAU_TU[loai];
        return (
          <Pressable
            key={loai}
            accessibilityRole="button"
            accessibilityLabel={`Theo dõi ${cauHinh.tenThuong}`}
            onPress={() => onChon(loai)}
            className="rounded-2xl bg-secondary p-4 active:opacity-70"
          >
            <HStack className="items-center gap-3">
              <Box className="h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <MaterialCommunityIcon name={cauHinh.icon} size={24} color={theme.PRIMARY} />
              </Box>
              <VStack className="flex-1">
                <Text size="lg" className="font-semibold">
                  {cauHinh.ten}
                </Text>
                <Text size="sm" className="text-muted-foreground">
                  {cauHinh.moTaNgan}
                </Text>
              </VStack>
              <MaterialCommunityIcon name="plus-circle-outline" size={24} color={theme.PRIMARY} />
            </HStack>
          </Pressable>
        );
      })}
    </VStack>
  );
}
