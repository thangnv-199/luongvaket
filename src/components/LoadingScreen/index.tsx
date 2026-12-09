import { Center } from 'src/components/ui/center';
import { Spinner } from 'src/components/ui/spinner';
import { useAppTheme } from 'src/configs/theme';

/**
 * @component
 * @description Loading toàn màn hình
 */
export default function LoadingScreen() {
  const theme = useAppTheme();

  return (
    <Center className="flex-1 bg-background">
      <Spinner size="large" color={theme.PRIMARY} />
    </Center>
  );
}
