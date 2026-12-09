import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Box } from 'src/components/ui/box';
import { Heading } from 'src/components/ui/heading';

/**
 * @screen
 * @description Màn hình trang chủ (tab).
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function Home() {
  return (
    <SafeAreaViewCustom>
      <Box className="p-4">
        <Heading size="2xl">Trang chủ</Heading>
      </Box>
    </SafeAreaViewCustom>
  );
}
