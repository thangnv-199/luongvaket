import { Switch, View } from 'react-native';
import BottomSheet from 'src/components/BottomSheet';
import { Ionicon, MaterialCommunityIcon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { CAU_HINH_DAU_TU, TLoaiDauTu } from '../../services';

interface IManageCategorySheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** Mọi loại theo thứ tự người dùng xếp */
  thuTu: TLoaiDauTu[];
  dsHien: TLoaiDauTu[];
  soGiaoDich: Record<TLoaiDauTu, number>;
  batTat: (loai: TLoaiDauTu, bat: boolean) => boolean;
  doiViTri: (loai: TLoaiDauTu, huong: -1 | 1) => void;
}

/**
 * @component
 * @description Bật/tắt và sắp xếp danh mục ở tab Đầu tư (trượt từ dưới lên): nút lên/xuống đổi chỗ với
 * danh mục liền kề, tab Đầu tư hiện theo thứ tự này. Danh mục đang có giao dịch luôn bật (công tắc
 * khoá, làm mờ, ghi số giao dịch)
 */
export default function ManageCategorySheet({
  isOpen,
  onClose,
  thuTu,
  dsHien,
  soGiaoDich,
  batTat,
  doiViTri,
}: IManageCategorySheetProps) {
  const theme = useAppTheme();

  return (
    <BottomSheet isOpen={isOpen} tieuDe="Danh mục đầu tư" onClose={onClose}>
      {thuTu.map((loai, viTri) => {
        const cauHinh = CAU_HINH_DAU_TU[loai];
        const bat = dsHien.includes(loai);
        const soGd = soGiaoDich[loai];
        return (
          <View key={loai}>
            <HStack className="items-center gap-3 py-3">
              <VStack>
                {(
                  [
                    { huong: -1, icon: 'chevron-up', nhan: 'lên', khoa: viTri === 0 },
                    {
                      huong: 1,
                      icon: 'chevron-down',
                      nhan: 'xuống',
                      khoa: viTri === thuTu.length - 1,
                    },
                  ] as const
                ).map((nut) => (
                  <Pressable
                    key={nut.huong}
                    accessibilityRole="button"
                    accessibilityLabel={`Chuyển danh mục ${cauHinh.tenThuong} ${nut.nhan}`}
                    disabled={nut.khoa}
                    hitSlop={{ left: 8, right: 8 }}
                    onPress={() => doiViTri(loai, nut.huong)}
                    className="px-1 py-0.5 active:opacity-60"
                  >
                    <Ionicon
                      name={nut.icon}
                      size={18}
                      color={nut.khoa ? theme.BORDER_SECONDARY : theme.GRAY_2}
                    />
                  </Pressable>
                ))}
              </VStack>
              <Box className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <MaterialCommunityIcon name={cauHinh.icon} size={22} color={theme.PRIMARY} />
              </Box>
              <VStack className="flex-1">
                <Text className="font-medium">{cauHinh.ten}</Text>
                <Text size="sm" className="text-muted-foreground">
                  {soGd > 0 ? `Đang có ${soGd} giao dịch` : cauHinh.moTaNgan}
                </Text>
              </VStack>
              <Switch
                accessibilityLabel={`Hiện danh mục ${cauHinh.tenThuong}`}
                value={bat}
                disabled={soGd > 0}
                // Android vẽ công tắc bị khoá giống hệt công tắc thường => làm mờ cho rõ là không bấm được
                style={{ opacity: soGd > 0 ? 0.4 : 1 }}
                onValueChange={(value) => {
                  batTat(loai, value);
                }}
                trackColor={{ false: theme.BORDER_SECONDARY, true: theme.PRIMARY }}
                thumbColor={theme.WHITE}
              />
            </HStack>
            <Divider className="opacity-50" />
          </View>
        );
      })}
      <Text size="xs" className="py-3 text-muted-foreground">
        Bấm mũi tên để đổi thứ tự hiện ở tab Đầu tư. Danh mục đang có giao dịch luôn hiện. Muốn ẩn
        thì xoá hết giao dịch của danh mục đó trước. Danh mục đang ẩn không tự lấy giá.
      </Text>
    </BottomSheet>
  );
}
