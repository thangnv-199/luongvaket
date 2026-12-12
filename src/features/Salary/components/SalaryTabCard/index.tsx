import { ReactNode } from 'react';
import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';

interface ISalaryTabCardProps {
  icon: IoniconProps['name'];
  title: string;
  /** Nội dung tóm tắt dưới tiêu đề (chuỗi hoặc node tuỳ ý) */
  children?: ReactNode;
  onPress: () => void;
}

/**
 * @component
 * @description 1 card ở tab Lương: icon + tiêu đề + tóm tắt + mũi tên. Dùng chung cho các card
 */
export default function SalaryTabCard({ icon, title, children, onPress }: ISalaryTabCardProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl bg-secondary p-4 active:opacity-70"
    >
      <Box className="h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
        <Ionicon name={icon} size={24} color={theme.PRIMARY} />
      </Box>

      <VStack className="flex-1 gap-0.5">
        <Text size="lg" className="font-semibold">
          {title}
        </Text>
        {typeof children === 'string' ? (
          <Text size="sm" className="text-muted-foreground">
            {children}
          </Text>
        ) : (
          children
        )}
      </VStack>
      <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
    </Pressable>
  );
}
