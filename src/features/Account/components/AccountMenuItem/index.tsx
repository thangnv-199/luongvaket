import { HStack } from 'src/components/ui/hstack';
import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import NewBadge from '../NewBadge';

interface IAccountMenuItemProps {
  icon: IoniconProps['name'];
  label: string;
  moTa?: string; // dòng mô tả nhỏ dưới nhãn
  coMoi?: boolean; // hiện nhãn "Mới"
  onPress: () => void;
}

/**
 * @component
 * @description 1 dòng menu ở tab Tài khoản: icon + nhãn (+ mô tả, nhãn "Mới") + mũi tên
 */
export default function AccountMenuItem({
  icon,
  label,
  moTa,
  coMoi,
  onPress,
}: IAccountMenuItemProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={coMoi ? `${label}, có nội dung mới` : label}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-xl bg-secondary px-4 py-3.5 active:opacity-70"
    >
      <Ionicon name={icon} size={22} color={theme.PRIMARY} />
      <VStack className="flex-1">
        <HStack className="items-center gap-2">
          <Text className="font-medium">{label}</Text>
          {coMoi && <NewBadge />}
        </HStack>
        {!!moTa && (
          <Text size="sm" className="text-muted-foreground">
            {moTa}
          </Text>
        )}
      </VStack>
      <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
    </Pressable>
  );
}
