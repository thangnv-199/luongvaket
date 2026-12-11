import { View } from 'react-native';
import BottomSheet from 'src/components/BottomSheet';
import { Ionicon } from 'src/components/Icons';
import { Divider } from 'src/components/ui/divider';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';

export interface ISelectSheetOption<T> {
  value: T;
  label: string;
  moTa?: string; // dòng mô tả nhỏ dưới nhãn
}

interface ISelectSheetProps<T> {
  isOpen: boolean;
  tieuDe: string;
  options: readonly ISelectSheetOption<T>[];
  value: T;
  onChange: (value: T) => void;
  onClose: () => void;
}

/**
 * @component
 * @description Danh sách chọn một phương án, trượt từ dưới lên (vd. chọn năm, vùng lương, thời
 * gian tự khoá). Chọn xong tự đóng
 */
export default function SelectSheet<T extends string | number>({
  isOpen,
  tieuDe,
  options,
  value,
  onChange,
  onClose,
}: ISelectSheetProps<T>) {
  const theme = useAppTheme();

  return (
    <BottomSheet isOpen={isOpen} tieuDe={tieuDe} onClose={onClose}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <View key={option.value}>
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                onChange(option.value);
                onClose();
              }}
              className="flex-row items-center gap-3 py-3.5 active:opacity-60"
            >
              <VStack className="flex-1">
                <Text className={selected ? 'font-semibold text-primary' : 'text-foreground'}>
                  {option.label}
                </Text>
                {!!option.moTa && (
                  <Text size="sm" className="text-muted-foreground">
                    {option.moTa}
                  </Text>
                )}
              </VStack>
              {selected && <Ionicon name="checkmark" size={20} color={theme.PRIMARY} />}
            </Pressable>
            <Divider className="opacity-50" />
          </View>
        );
      })}
    </BottomSheet>
  );
}
