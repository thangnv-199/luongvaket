import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Box } from 'src/components/ui/box';
import { Heading } from 'src/components/ui/heading';

export default function Work() {
  return (
    <SafeAreaViewCustom>
      <Box className="p-4">
        <Heading size="2xl">Công việc</Heading>
      </Box>
    </SafeAreaViewCustom>
  );
}
