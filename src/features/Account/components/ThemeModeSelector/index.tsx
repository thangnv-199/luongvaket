import { Ionicon, IoniconProps } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { ThemeMode, useAppTheme, useThemeMode } from 'src/configs/theme';

const THEME_MODE_OPTIONS: { value: ThemeMode; label: string; icon: IoniconProps['name'] }[] = [
  { value: 'light', label: 'Sáng', icon: 'sunny-outline' },
  { value: 'dark', label: 'Tối', icon: 'moon-outline' },
  { value: 'system', label: 'Theo máy', icon: 'phone-portrait-outline' },
];

/**
 * @component
 * @description Chọn chế độ giao diện Sáng / Tối / Theo máy (lưu lại khi mở lại app)
 */
export default function ThemeModeSelector() {
  const theme = useAppTheme();
  const [themeMode, setThemeMode] = useThemeMode();

  return (
    <VStack className="gap-3">
      <Text className="font-medium text-muted-foreground">Giao diện</Text>

      <HStack className="gap-1 rounded-xl bg-secondary p-1">
        {THEME_MODE_OPTIONS.map((option) => {
          const selected = themeMode === option.value;

          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`Giao diện ${option.label}`}
              onPress={() => setThemeMode(option.value)}
              className={`flex-1 flex-row items-center justify-center gap-2 rounded-lg py-2.5 ${
                selected ? 'bg-background shadow-hard-5' : ''
              }`}
            >
              <Ionicon
                name={option.icon}
                size={18}
                color={selected ? theme.PRIMARY : theme.TEXT_SECONDARY}
              />
              <Text
                size="sm"
                className={selected ? 'font-medium text-primary' : 'text-muted-foreground'}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
    </VStack>
  );
}
