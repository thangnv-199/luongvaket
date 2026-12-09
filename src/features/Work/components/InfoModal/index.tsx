import { ReactNode } from 'react';
import { Modal, Pressable as RNPressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Button, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';

interface IInfoModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/**
 * @component
 * @description Khung modal thông tin: nền mờ (bấm ra ngoài để đóng), tiêu đề + nút X, nội dung cuộn
 * được, nút "Đã hiểu" ở cuối. Đóng => gỡ khỏi cây (không giữ Modal ẩn)
 */
export default function InfoModal({ visible, onClose, title, children }: IInfoModalProps) {
  const theme = useAppTheme();

  // Gỡ hẳn Modal khi đóng: Modal giữ lại với visible=false đôi khi để lại lớp phủ vô hình chặn chạm
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 16 }}>
        {/* Nền mờ là lớp riêng phía sau (không bọc nội dung): bọc Pressable quanh ScrollView sẽ
            tranh cử chỉ kéo với ScrollView */}
        <RNPressable
          accessibilityLabel="Đóng"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.OVERLAY }]}
        />

        {/* maxHeight đặt ở khung + ScrollView flexShrink để khung không cao quá màn hình và nội
            dung cuộn được bên trong */}
        <Box className="overflow-hidden rounded-2xl bg-background" style={{ maxHeight: '90%' }}>
          <HStack className="items-center border-b border-border px-4 py-3">
            <Text size="lg" className="flex-1 font-semibold">
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              hitSlop={8}
              onPress={onClose}
              className="active:opacity-60"
            >
              <Ionicon name="close" size={24} color={theme.TEXT_TERNARY} />
            </Pressable>
          </HStack>

          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ padding: 16 }}>
            <VStack className="gap-[18px]">
              {children}
              <Button className="h-11" onPress={onClose}>
                <ButtonText>Đã hiểu</ButtonText>
              </Button>
            </VStack>
          </ScrollView>
        </Box>
      </View>
    </Modal>
  );
}

/** 1 mục trong modal: tiêu đề + nội dung */
export const InfoSection = ({ tieuDe, children }: { tieuDe: string; children: ReactNode }) => (
  <VStack className="gap-1.5">
    <Text className="font-semibold">{tieuDe}</Text>
    {children}
  </VStack>
);

/** 1 gạch đầu dòng chữ nhỏ */
export const InfoBullet = ({ children }: { children: ReactNode }) => (
  <HStack className="gap-2">
    <Text size="sm" className="text-muted-foreground">
      •
    </Text>
    <Text size="sm" className="flex-1 text-muted-foreground">
      {children}
    </Text>
  </HStack>
);
