import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';

interface IGettingStartedProps {
  coNoiLamViec: boolean;
  coGiaoDich: boolean;
  coThongTinCaNhan: boolean;
}

/**
 * @component
 * @description Hướng dẫn bắt đầu ở Trang chủ cho người mới (chưa có thu nhập lẫn giao dịch đầu tư):
 * các bước thêm nơi làm việc + lương, ghi giao dịch đầu tư, nhập thông tin cá nhân. Bước đã làm có
 * dấu tích, chạm bước => màn tương ứng
 */
export default function GettingStarted({
  coNoiLamViec,
  coGiaoDich,
  coThongTinCaNhan,
}: IGettingStartedProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();

  const dsBuoc = [
    {
      key: 'noiLamViec',
      xong: coNoiLamViec,
      tieuDe: 'Thêm nơi làm việc và mức lương',
      moTa: 'Theo dõi thu nhập, kiểm tra quyền lợi BHXH',
      onPress: () => navigation.navigate(SCREENS_NAME.WORKPLACE_FORM),
    },
    {
      key: 'dauTu',
      xong: coGiaoDich,
      tieuDe: 'Ghi lại lần mua vàng, bạc, tiền số',
      moTa: 'Xem lãi/lỗ theo giá hôm nay',
      onPress: () => navigation.navigate(SCREENS_NAME.INVESTMENT),
    },
    {
      key: 'caNhan',
      xong: coThongTinCaNhan,
      tieuDe: 'Nhập ngày sinh, giới tính',
      moTa: 'Để ước tính tuổi nghỉ hưu và lương hưu',
      onPress: () => navigation.navigate(SCREENS_NAME.PERSONAL_INFO),
    },
  ];

  return (
    <VStack className="gap-3 rounded-2xl bg-secondary p-4">
      <VStack className="gap-0.5">
        <Text size="lg" className="font-semibold">
          Bắt đầu với Lương & Két
        </Text>
        <Text size="sm" className="text-muted-foreground">
          Dữ liệu chỉ lưu trên máy của bạn, không cần tài khoản
        </Text>
      </VStack>
      <VStack>
        {dsBuoc.map((buoc, index) => (
          <Pressable
            key={buoc.key}
            accessibilityRole="button"
            accessibilityLabel={buoc.tieuDe}
            accessibilityState={{ checked: buoc.xong }}
            onPress={buoc.onPress}
            className={`flex-row items-center gap-3 py-3 active:opacity-60 ${
              index ? 'border-t border-border' : ''
            }`}
          >
            <Box
              className={`h-8 w-8 items-center justify-center rounded-full ${
                buoc.xong ? 'bg-primary' : 'border border-border'
              }`}
            >
              {buoc.xong ? (
                <Ionicon name="checkmark" size={18} color={theme.PRIMARY_FOREGROUND} />
              ) : (
                <Text size="sm" className="font-semibold text-muted-foreground">
                  {index + 1}
                </Text>
              )}
            </Box>
            <VStack className="flex-1">
              <Text
                size="sm"
                className={`font-medium ${buoc.xong ? 'text-muted-foreground line-through' : ''}`}
              >
                {buoc.tieuDe}
              </Text>
              <Text size="xs" className="text-muted-foreground">
                {buoc.moTa}
              </Text>
            </VStack>
            <Ionicon name="chevron-forward" size={18} color={theme.TEXT_TERNARY} />
          </Pressable>
        ))}
      </VStack>
    </VStack>
  );
}
