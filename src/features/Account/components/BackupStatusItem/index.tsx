import { Ionicon } from 'src/components/Icons';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import useTrangThaiSaoLuu from '../../hooks/useTrangThaiSaoLuu';

/**
 * @component
 * @description Dòng "Sao lưu & khôi phục" ở tab Tài khoản kèm lần sao lưu gần nhất; cần nhắc (đã có
 * dữ liệu mà chưa sao lưu / quá 30 ngày) => icon + chữ màu cam
 */
export default function BackupStatusItem() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const { moTa, canNhac } = useTrangThaiSaoLuu();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => navigation.navigate(SCREENS_NAME.BACKUP_RESTORE)}
      className="flex-row items-center gap-3 rounded-xl bg-secondary px-4 py-3.5 active:opacity-70"
    >
      <Ionicon
        name={canNhac ? 'cloud-offline-outline' : 'cloud-upload-outline'}
        size={22}
        color={canNhac ? theme.WARNING : theme.PRIMARY}
      />
      <VStack className="flex-1">
        <Text className="font-medium">Sao lưu & khôi phục</Text>
        <Text
          size="xs"
          className={canNhac ? undefined : 'text-muted-foreground'}
          style={canNhac ? { color: theme.WARNING } : undefined}
        >
          {canNhac ? `${moTa} · nên sao lưu ngay` : `Sao lưu gần nhất: ${moTa.toLowerCase()}`}
        </Text>
      </VStack>
      <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
    </Pressable>
  );
}
