import { Center } from 'src/components/ui/center';
import { Text } from 'src/components/ui/text';
import { useAppTheme } from 'src/configs/theme';
import { MaterialCommunityIcon } from '../Icons';

export interface IEmptyDataProps {
  message?: string;
}

/**
 * @component
 * @description Hiển thị khi danh sách rỗng (ListEmptyComponent)
 */
export default function EmptyData({ message }: IEmptyDataProps) {
  const theme = useAppTheme();

  return (
    <Center className="flex-1 py-12">
      <MaterialCommunityIcon name="inbox-outline" size={64} color={theme.TEXT_TERNARY} />
      <Text size="lg" bold className="mt-4 text-muted-foreground">
        {message ?? 'Không có dữ liệu'}
      </Text>
    </Center>
  );
}
