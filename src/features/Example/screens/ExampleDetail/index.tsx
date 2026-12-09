import moment from 'moment';
import { ScrollView } from 'react-native';
import EmptyData from 'src/components/EmptyData';
import LoadingScreen from 'src/components/LoadingScreen';
import { Heading } from 'src/components/ui/heading';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppRoute } from 'src/configs/navigation';
import { DATE_TIME_FORMAT } from 'src/constants';
import { useGetExampleDetail } from '../../services';

/**
 * @screen
 * @description Màn hình chi tiết ví dụ. Mở được bằng deep link myappmylife://ExampleDetail?exampleId=1
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function ExampleDetail() {
  const { params } = useAppRoute<'ExampleDetail'>();

  const { data, isLoading } = useGetExampleDetail({ params: params?.exampleId });

  if (isLoading) return <LoadingScreen />;

  if (!data) return <EmptyData />;

  return (
    <ScrollView className="bg-background" showsVerticalScrollIndicator={false}>
      <VStack space="lg" className="p-4">
        <Heading size="xl">{data.ten}</Heading>

        <VStack space="xs">
          <Text size="sm" className="text-muted-foreground">
            Mô tả
          </Text>
          <Text size="lg">{data.moTa || '--'}</Text>
        </VStack>

        <Text size="sm" className="text-muted-foreground">
          {moment(data.thoiGianTao).format(DATE_TIME_FORMAT)}
        </Text>
      </VStack>
    </ScrollView>
  );
}
