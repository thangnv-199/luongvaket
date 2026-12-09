import moment from 'moment';
import { memo } from 'react';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { DATE_TIME_FORMAT } from 'src/constants';
import { EEXAMPLE_STATUS, IExample } from '../../services';
import { ItemContainer, StatusDot } from './styled';

export interface IExampleItemProps {
  data: IExample;
  onPress?: (item: IExample) => void;
}

/**
 * @component
 * @description Một dòng trong danh sách ví dụ
 */
function ExampleItem({ data, onPress }: IExampleItemProps) {
  return (
    <ItemContainer activeOpacity={0.7} onPress={() => onPress?.(data)}>
      <HStack space="sm" className="items-center">
        <StatusDot active={data.trangThai === EEXAMPLE_STATUS.HOAT_DONG} />
        <VStack className="flex-1">
          <Text size="lg" bold numberOfLines={1}>
            {data.ten}
          </Text>
          {!!data.moTa && (
            <Text size="sm" className="text-muted-foreground" numberOfLines={2}>
              {data.moTa}
            </Text>
          )}
        </VStack>
        <Text size="xs" className="text-muted-foreground">
          {moment(data.thoiGianTao).format(DATE_TIME_FORMAT)}
        </Text>
      </HStack>
    </ItemContainer>
  );
}

export default memo(ExampleItem);
