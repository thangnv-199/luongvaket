import { View } from 'react-native';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { IThongTinCaNhan } from '../../services';
import { getChuCaiDau } from '../../utils';

interface IProfileHeaderProps {
  thongTin?: IThongTinCaNhan | null;
}

/**
 * @component
 * @description Avatar chữ cái đầu + tên người dùng ở đầu tab Tài khoản
 */
export default function ProfileHeader({ thongTin }: IProfileHeaderProps) {
  return (
    <HStack className="items-center gap-4">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-primary">
        <Text className="text-2xl font-semibold text-primary-foreground">
          {getChuCaiDau(thongTin?.hoTen)}
        </Text>
      </View>

      <VStack className="flex-1">
        <Text size="lg" className="font-semibold" numberOfLines={1}>
          {thongTin?.hoTen || 'Chưa có tên'}
        </Text>
        {!!thongTin?.bietDanh && (
          <Text size="sm" className="text-muted-foreground" numberOfLines={1}>
            {thongTin.bietDanh}
          </Text>
        )}
      </VStack>
    </HStack>
  );
}
