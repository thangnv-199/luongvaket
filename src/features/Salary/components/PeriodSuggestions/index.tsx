import { Fragment } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { formatKhoangThoiGian } from '../../utils';
import { IGoiYQuaTrinhDong } from '../../services';

interface IPeriodSuggestionsProps {
  dsGoiY: IGoiYQuaTrinhDong[];
}

/**
 * @component
 * @description Gợi ý thêm quá trình đóng từ các nơi làm việc chưa có. Bấm => form thêm điền sẵn
 * đơn vị + thời gian (người dùng chỉnh lại theo sổ, vd. bỏ tháng thử việc)
 */
export default function PeriodSuggestions({ dsGoiY }: IPeriodSuggestionsProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();

  if (!dsGoiY.length) return null;

  return (
    <VStack space="sm">
      <VStack>
        <Text className="font-semibold text-muted-foreground">Gợi ý từ nơi làm việc</Text>
        <Text size="sm" className="text-muted-foreground">
          Kiểm tra lại theo sổ BHXH: tháng thử việc thường không đóng
        </Text>
      </VStack>

      <VStack className="rounded-xl border border-dashed border-input px-4 py-1">
        {dsGoiY.map((goiY, index) => (
          <Fragment key={goiY.noiLamViecId}>
            {index > 0 && <Divider className="opacity-50" />}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Thêm quá trình đóng tại ${goiY.donVi}`}
              onPress={() =>
                navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_PERIOD_FORM, { goiY })
              }
              className="py-2.5 active:opacity-60"
            >
              <HStack className="items-center gap-2">
                <VStack className="flex-1">
                  <Text className="font-medium" numberOfLines={1}>
                    {goiY.donVi}
                  </Text>
                  <Text size="sm" className="text-muted-foreground">
                    {formatKhoangThoiGian(goiY)}
                  </Text>
                </VStack>
                <Ionicon name="add-circle-outline" size={22} color={theme.PRIMARY} />
              </HStack>
            </Pressable>
          </Fragment>
        ))}
      </VStack>
    </VStack>
  );
}
