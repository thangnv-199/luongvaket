import { useState } from 'react';
import { Modal, Pressable as RNPressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';

interface IIncomeYearSelectorProps {
  namDau: number; // năm cũ nhất được chọn
  namCuoi: number; // năm mới nhất được chọn (năm nay)
  namChon: number;
  toanBo: boolean;
  onChangeNam: (nam: number) => void;
  onChangeToanBo: (toanBo: boolean) => void;
}

const Tab = ({
  nhan,
  selected,
  onPress,
}: {
  nhan: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="tab"
    accessibilityState={{ selected }}
    onPress={onPress}
    className={`flex-1 items-center rounded-lg py-2 ${selected ? 'bg-background' : ''}`}
  >
    <Text
      size="sm"
      className={selected ? 'font-semibold text-foreground' : 'text-muted-foreground'}
    >
      {nhan}
    </Text>
  </Pressable>
);

const NutMuiTen = ({
  huong,
  disabled,
  onPress,
}: {
  huong: 'truoc' | 'sau';
  disabled: boolean;
  onPress: () => void;
}) => {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={huong === 'truoc' ? 'Năm trước' : 'Năm sau'}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      className={`h-10 w-10 items-center justify-center rounded-full ${
        disabled ? 'opacity-30' : 'active:bg-primary/10'
      }`}
    >
      <Ionicon
        name={huong === 'truoc' ? 'chevron-back' : 'chevron-forward'}
        size={22}
        color={theme.PRIMARY}
      />
    </Pressable>
  );
};

/**
 * @component
 * @description Chọn kỳ thống kê thu nhập: 2 tab "Theo năm" / "Toàn bộ"; ở "Theo năm" có mũi tên
 * lùi/tiến 1 năm, bấm vào năm để mở danh sách năm (trượt từ dưới lên) nhảy nhanh tới năm xa.
 * Rộng cố định dù có bao nhiêu năm
 */
export default function IncomeYearSelector({
  namDau,
  namCuoi,
  namChon,
  toanBo,
  onChangeNam,
  onChangeToanBo,
}: IIncomeYearSelectorProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const [moDanhSach, setMoDanhSach] = useState(false);

  const dsNam = Array.from({ length: namCuoi - namDau + 1 }, (_, index) => namCuoi - index);

  return (
    <VStack className="gap-2">
      <HStack className="rounded-xl bg-secondary p-1">
        <Tab nhan="Theo năm" selected={!toanBo} onPress={() => onChangeToanBo(false)} />
        <Tab nhan="Toàn bộ" selected={toanBo} onPress={() => onChangeToanBo(true)} />
      </HStack>

      {!toanBo && (
        <HStack className="items-center justify-between">
          <NutMuiTen
            huong="truoc"
            disabled={namChon <= namDau}
            onPress={() => onChangeNam(namChon - 1)}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Năm ${namChon}, bấm để chọn năm khác`}
            onPress={() => setMoDanhSach(true)}
            className="flex-row items-center gap-1 rounded-lg px-3 py-1.5 active:bg-primary/10"
          >
            <Text size="lg" className="font-semibold">
              Năm {namChon}
            </Text>
            <Ionicon name="chevron-down" size={18} color={theme.TEXT_TERNARY} />
          </Pressable>
          <NutMuiTen
            huong="sau"
            disabled={namChon >= namCuoi}
            onPress={() => onChangeNam(namChon + 1)}
          />
        </HStack>
      )}

      {/* Gỡ hẳn Modal khi đóng (giống InfoModal): Modal ẩn đôi khi để lại lớp phủ chặn chạm */}
      {moDanhSach && (
        <Modal
          visible
          transparent
          animationType="slide"
          statusBarTranslucent
          onRequestClose={() => setMoDanhSach(false)}
        >
          <View style={{ flex: 1, justifyContent: 'flex-end' }}>
            <RNPressable
              accessibilityLabel="Đóng"
              onPress={() => setMoDanhSach(false)}
              style={[StyleSheet.absoluteFill, { backgroundColor: theme.OVERLAY }]}
            />
            <Box
              className="rounded-t-2xl bg-background"
              style={{ maxHeight: '60%', paddingBottom: insets.bottom }}
            >
              <Text size="lg" className="border-b border-border px-4 py-3 font-semibold">
                Chọn năm
              </Text>
              <ScrollView
                style={{ flexShrink: 1 }}
                contentContainerStyle={{ paddingHorizontal: 16 }}
              >
                {dsNam.map((nam) => {
                  const selected = nam === namChon;
                  return (
                    <View key={nam}>
                      <Pressable
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        onPress={() => {
                          onChangeNam(nam);
                          setMoDanhSach(false);
                        }}
                        className="flex-row items-center py-3.5 active:opacity-60"
                      >
                        <Text
                          className={`flex-1 ${
                            selected ? 'font-semibold text-primary' : 'text-foreground'
                          }`}
                        >
                          Năm {nam}
                        </Text>
                        {selected && <Ionicon name="checkmark" size={20} color={theme.PRIMARY} />}
                      </Pressable>
                      <Divider className="opacity-50" />
                    </View>
                  );
                })}
              </ScrollView>
            </Box>
          </View>
        </Modal>
      )}
    </VStack>
  );
}
