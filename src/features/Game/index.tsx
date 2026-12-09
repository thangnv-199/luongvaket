import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Box } from 'src/components/ui/box';
import { Heading } from 'src/components/ui/heading';

/**
 * @screen
 * @description Màn hình Trò chơi (tab). TODO: nội dung theo design
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function Game() {
  return (
    <SafeAreaViewCustom>
      <Box className="p-4">
        <Heading size="2xl">Trò chơi</Heading>
      </Box>
    </SafeAreaViewCustom>
  );
}
