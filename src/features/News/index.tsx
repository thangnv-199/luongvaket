import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Box } from 'src/components/ui/box';
import { Heading } from 'src/components/ui/heading';

/**
 * @screen
 * @description Màn hình Tin tức & Sự kiện (tab). TODO: nội dung theo design
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function News() {
  return (
    <SafeAreaViewCustom>
      <Box className="p-4">
        <Heading size="2xl">Tin tức & Sự kiện</Heading>
      </Box>
    </SafeAreaViewCustom>
  );
}
