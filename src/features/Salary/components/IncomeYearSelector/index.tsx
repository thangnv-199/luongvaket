import { useState } from 'react';
import { Ionicon } from 'src/components/Icons';
import SelectSheet from 'src/components/SelectSheet';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { useAppTheme } from 'src/configs/theme';

interface IIncomeYearSelectorProps {
  namDau: number; // năm cũ nhất được chọn
  namCuoi: number; // năm mới nhất được chọn (năm nay)
  nam: number | null; // null = toàn bộ
  onChange: (nam: number | null) => void;
}

/** Giá trị của mục "Toàn bộ" trong danh sách chọn (SelectSheet không nhận null) */
const TOAN_BO = 0;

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
 * @description Chọn kỳ thống kê thu nhập: bấm vào nhãn để mở danh sách (trượt từ dưới lên) gồm
 * "Toàn bộ" + các năm; mũi tên lùi/tiến 1 năm (đang ở Toàn bộ: lùi => năm nay, không tiến).
 * Rộng cố định dù có bao nhiêu năm
 */
export default function IncomeYearSelector({
  namDau,
  namCuoi,
  nam,
  onChange,
}: IIncomeYearSelectorProps) {
  const theme = useAppTheme();
  const [moDanhSach, setMoDanhSach] = useState(false);

  const dsNam = Array.from({ length: namCuoi - namDau + 1 }, (_, index) => namCuoi - index);
  const nhan = nam === null ? 'Toàn bộ' : `Năm ${nam}`;

  return (
    <>
      <HStack className="items-center justify-between">
        <NutMuiTen
          huong="truoc"
          disabled={nam !== null && nam <= namDau}
          onPress={() => onChange(nam === null ? namCuoi : nam - 1)}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${nhan}, bấm để chọn năm khác`}
          onPress={() => setMoDanhSach(true)}
          className="flex-row items-center gap-1 rounded-lg px-3 py-1.5 active:bg-primary/10"
        >
          <Text size="lg" className="font-semibold">
            {nhan}
          </Text>
          <Ionicon name="chevron-down" size={18} color={theme.TEXT_TERNARY} />
        </Pressable>
        <NutMuiTen
          huong="sau"
          disabled={nam === null || nam >= namCuoi}
          onPress={() => nam !== null && onChange(nam + 1)}
        />
      </HStack>

      <SelectSheet
        isOpen={moDanhSach}
        tieuDe="Chọn năm"
        options={[
          { value: TOAN_BO, label: 'Toàn bộ' },
          ...dsNam.map((item) => ({ value: item, label: `Năm ${item}` })),
        ]}
        value={nam ?? TOAN_BO}
        onChange={(value) => onChange(value === TOAN_BO ? null : value)}
        onClose={() => setMoDanhSach(false)}
      />
    </>
  );
}
