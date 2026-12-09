import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Box } from 'src/components/ui/box';
import { Heading } from 'src/components/ui/heading';

export default function Market() {
  return (
    <SafeAreaViewCustom>
      <Box className="p-4">
        <Heading size="2xl">Thị trường</Heading>
      </Box>
    </SafeAreaViewCustom>
  );
}
