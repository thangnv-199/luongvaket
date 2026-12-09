import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { useAppTheme } from 'src/configs/theme';

interface IAccountMenuItemProps {
  icon: IoniconProps['name'];
  label: string;
  onPress: () => void;
}

/**
 * @component
 * @description 1 dòng menu ở tab Tài khoản: icon + nhãn + mũi tên
 */
export default function AccountMenuItem({ icon, label, onPress }: IAccountMenuItemProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-xl bg-secondary px-4 py-3.5 active:opacity-70"
    >
      <Ionicon name={icon} size={22} color={theme.PRIMARY} />
      <Text className="flex-1 font-medium">{label}</Text>
      <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
    </Pressable>
  );
}
