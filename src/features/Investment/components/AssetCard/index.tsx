import { ReactNode } from 'react';
import { MaterialCommunityIcon, MaterialCommunityIconProps } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';

interface IAssetCardProps {
  icon: MaterialCommunityIconProps['name'];
  title: string;
  /** Dòng phụ cạnh tiêu đề (vd. "4 chỉ") */
  subtitle?: string;
  /** Nội dung tóm tắt dưới tiêu đề (chuỗi hoặc node) */
  children?: ReactNode;
  onPress: () => void;
}

/**
 * @component
 * @description 1 danh mục ở tab Đầu tư (vàng, bạc, sau này tiền số...): hàng tiêu đề (icon, tên,
 * dòng phụ, mũi tên) + phần tóm tắt bên dưới. Bấm để vào màn chi tiết danh mục
 */
export default function AssetCard({ icon, title, subtitle, children, onPress }: IAssetCardProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      className="gap-3 rounded-2xl bg-secondary p-4 active:opacity-70"
    >
      <HStack className="items-center gap-3">
        <Box className="h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
          <MaterialCommunityIcon name={icon} size={24} color={theme.PRIMARY} />
        </Box>
        <VStack className="flex-1">
          <Text size="lg" className="font-semibold">
            {title}
          </Text>
          {!!subtitle && (
            <Text size="sm" className="text-muted-foreground">
              {subtitle}
            </Text>
          )}
        </VStack>
        <MaterialCommunityIcon name="chevron-right" size={22} color={theme.TEXT_TERNARY} />
      </HStack>
      {typeof children === 'string' ? (
        <Text size="sm" className="text-muted-foreground">
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}
