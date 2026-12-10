import { useAtom } from 'jotai';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import useNguoiPhuThuoc from 'src/features/Work/hooks/useNguoiPhuThuoc';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import {
  DS_VUNG_LUONG,
  VUNG_LUONG_LABEL,
  VUNG_LUONG_MO_TA,
  vungLuongAtom,
} from 'src/features/Work/services';

/**
 * @component
 * @description Cài đặt dùng chung cho các phép tính ở tab Công việc: vùng lương tối thiểu chung
 * (nơi làm việc chưa chọn vùng, trần BHTN, trợ cấp thất nghiệp) và lối vào danh sách người phụ
 * thuộc giảm trừ gia cảnh (thuế TNCN, máy tính lương)
 */
export default function CalculationSetting() {
  const theme = useAppTheme();
  const [vung, setVung] = useAtom(vungLuongAtom);
  const navigation = useAppNavigation();
  const { ds, soNguoiThangNay } = useNguoiPhuThuoc();
  const moTaPhuThuoc = !ds.length
    ? 'Chưa thêm ai'
    : `${soNguoiThangNay} người được giảm trừ tháng này`;

  return (
    <VStack className="gap-3 rounded-xl bg-secondary px-4 py-3">
      <HStack className="items-center gap-3">
        <Ionicon name="map-outline" size={22} color={theme.PRIMARY} />
        <VStack className="flex-1">
          <Text className="font-medium">Vùng lương tối thiểu chung</Text>
          <Text size="sm" className="text-muted-foreground">
            Dùng khi nơi làm việc chưa chọn vùng
          </Text>
        </VStack>
      </HStack>
      <HStack className="gap-1 rounded-lg bg-background p-1">
        {DS_VUNG_LUONG.map((item) => {
          const selected = item === vung;
          return (
            <Pressable
              key={item}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={VUNG_LUONG_LABEL[item]}
              onPress={() => setVung(item)}
              className={`flex-1 items-center rounded-md py-2 ${selected ? 'bg-primary/10' : ''}`}
            >
              <Text
                size="sm"
                className={selected ? 'font-medium text-primary' : 'text-muted-foreground'}
              >
                {VUNG_LUONG_LABEL[item]}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
      <Text size="xs" className="text-muted-foreground">
        {VUNG_LUONG_LABEL[vung]}: {VUNG_LUONG_MO_TA[vung]}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Người phụ thuộc: ${moTaPhuThuoc}`}
        onPress={() => navigation.navigate(SCREENS_NAME.DEPENDENT_LIST)}
        className="border-t border-border pt-3 active:opacity-70"
      >
        <HStack className="items-center gap-3">
          <Ionicon name="people-outline" size={22} color={theme.PRIMARY} />
          <VStack className="flex-1">
            <Text className="font-medium">Người phụ thuộc</Text>
            <Text size="sm" className="text-muted-foreground">
              Giảm trừ gia cảnh · {moTaPhuThuoc}
            </Text>
          </VStack>
          <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
        </HStack>
      </Pressable>
    </VStack>
  );
}
