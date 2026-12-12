import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import type { INhacViec } from '../../hooks/useNhacViec';

/**
 * @component
 * @description Mục "Việc cần chú ý" ở Trang chủ: mỗi việc 1 dòng (icon theo mức độ, tiêu đề, mô tả),
 * chạm => màn xử lý. Không có việc nào => ẩn cả mục
 */
export default function ReminderList({ ds }: { ds: INhacViec[] }) {
  const theme = useAppTheme();
  if (!ds.length) return null;

  const mau = { loi: theme.ERROR, canhBao: theme.WARNING, thongTin: theme.PRIMARY };

  return (
    <VStack className="gap-2">
      <Text className="font-semibold">Việc cần chú ý</Text>
      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {ds.map((item, index) => (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.tieuDe}
            onPress={item.onPress}
            className={`flex-row items-center gap-3 py-3 active:opacity-60 ${
              index ? 'border-t border-border' : ''
            }`}
          >
            <Box
              className="h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: `${mau[item.mucDo]}1F` }}
            >
              <Ionicon name={item.icon} size={18} color={mau[item.mucDo]} />
            </Box>
            <VStack className="flex-1">
              <Text size="sm" className="font-medium">
                {item.tieuDe}
              </Text>
              {!!item.moTa && (
                <Text size="xs" className="text-muted-foreground">
                  {item.moTa}
                </Text>
              )}
            </VStack>
            <Ionicon name="chevron-forward" size={18} color={theme.TEXT_TERNARY} />
          </Pressable>
        ))}
      </VStack>
    </VStack>
  );
}
