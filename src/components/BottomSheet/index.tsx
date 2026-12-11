import { ReactNode } from 'react';
import { Modal, Pressable as RNPressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box } from 'src/components/ui/box';
import { Text } from 'src/components/ui/text';
import { useAppTheme } from 'src/configs/theme';

interface IBottomSheetProps {
  isOpen: boolean;
  tieuDe: string;
  onClose: () => void;
  children: ReactNode;
  /** Phần cố định dưới cùng, không cuộn theo nội dung (vd. nút xác nhận) */
  footer?: ReactNode;
}

/**
 * @component
 * @description Khung trượt từ dưới lên: nền mờ (bấm để đóng), tiêu đề, nội dung cuộn được, cao tối
 * đa 60% màn hình. Dùng cho SelectSheet, danh sách cài đặt nhanh...
 */
export default function BottomSheet({
  isOpen,
  tieuDe,
  onClose,
  children,
  footer,
}: IBottomSheetProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  // Gỡ hẳn Modal khi đóng (giống InfoModal): Modal ẩn đôi khi để lại lớp phủ chặn chạm
  if (!isOpen) return null;

  return (
    <Modal visible transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <RNPressable
          accessibilityLabel="Đóng"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.OVERLAY }]}
        />
        <Box
          className="rounded-t-2xl bg-background"
          style={{ maxHeight: '60%', paddingBottom: insets.bottom }}
        >
          <Text size="lg" className="border-b border-border px-4 py-3 font-semibold">
            {tieuDe}
          </Text>
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {children}
          </ScrollView>
          {!!footer && <Box className="border-t border-border px-4 pt-3 pb-2">{footer}</Box>}
        </Box>
      </View>
    </Modal>
  );
}
