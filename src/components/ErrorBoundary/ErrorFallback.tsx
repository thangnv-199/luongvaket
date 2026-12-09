import { useEffect } from 'react';
import { FallbackComponentProps } from 'react-native-error-boundary';
import RNRestart from 'react-native-restart';
import { Button, ButtonText } from 'src/components/ui/button';
import { Center } from 'src/components/ui/center';
import { Heading } from 'src/components/ui/heading';
import { Text } from 'src/components/ui/text';
import SafeAreaViewCustom from '../SafeAreaViewCustom';

/**
 * @component
 * @description Màn hình hiển thị khi app bị crash ở tầng JS
 */
export default function ErrorFallback({ error }: FallbackComponentProps) {
  useEffect(() => {
    console.log('ErrorBoundary: ', error);
  }, [error]);

  return (
    <SafeAreaViewCustom>
      <Center className="flex-1 px-6">
        <Heading size="xl" className="mb-4">
          OOPS!!
        </Heading>
        <Text className="mb-8 text-center">Đã có lỗi xảy ra, vui lòng thử lại sau.</Text>
        <Button onPress={() => RNRestart.restart()}>
          <ButtonText>Thử lại</ButtonText>
        </Button>
      </Center>
    </SafeAreaViewCustom>
  );
}
