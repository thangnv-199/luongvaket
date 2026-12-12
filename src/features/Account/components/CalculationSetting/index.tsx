import { useAtom, useAtomValue } from 'jotai';
import { useState } from 'react';
import SelectSheet from 'src/components/SelectSheet';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import useNguoiPhuThuoc from 'src/features/Salary/hooks/useNguoiPhuThuoc';
import { kyNhanLuong, nhanNgayLuong } from 'src/features/Salary/utils/payday';
import { formatNgayDuong } from 'src/features/Home/utils/home';
import PaydaySheet from '../PaydaySheet';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import {
  DS_VUNG_LUONG,
  VUNG_LUONG_LABEL,
  VUNG_LUONG_MO_TA,
  vungLuongAtom,
  ngayNhanLuongAtom,
} from 'src/features/Salary/services';

/**
 * @component
 * @description Cài đặt dùng chung cho các phép tính ở tab Lương: vùng lương tối thiểu chung
 * (nơi làm việc chưa chọn vùng, trần BHTN, trợ cấp thất nghiệp), ngày nhận lương (đếm ngược ở Trang
 * chủ, PaydaySheet) và lối vào danh sách người phụ
 * thuộc giảm trừ gia cảnh (thuế TNCN, máy tính lương)
 */
export default function CalculationSetting() {
  const theme = useAppTheme();
  const [vung, setVung] = useAtom(vungLuongAtom);
  const [moChonVung, setMoChonVung] = useState(false);
  const ngayLuong = useAtomValue(ngayNhanLuongAtom);
  const [moNgayLuong, setMoNgayLuong] = useState(false);
  const ky = kyNhanLuong(ngayLuong);
  const navigation = useAppNavigation();
  const { ds, soNguoiThangNay } = useNguoiPhuThuoc();
  const moTaPhuThuoc = !ds.length
    ? 'Chưa thêm ai'
    : `${soNguoiThangNay} người được giảm trừ tháng này`;

  return (
    <VStack className="gap-3 rounded-xl bg-secondary px-4 py-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Vùng lương tối thiểu chung: ${VUNG_LUONG_LABEL[vung]}, bấm để đổi`}
        onPress={() => setMoChonVung(true)}
        className="active:opacity-70"
      >
        <HStack className="items-center gap-3">
          <Ionicon name="map-outline" size={22} color={theme.PRIMARY} />
          <VStack className="flex-1">
            <Text className="font-medium">Vùng lương tối thiểu chung</Text>
            <Text size="sm" className="text-muted-foreground">
              Dùng khi nơi làm việc chưa chọn vùng
            </Text>
          </VStack>
          <Text size="sm" className="font-medium text-primary">
            {VUNG_LUONG_LABEL[vung]}
          </Text>
          <Ionicon name="chevron-down" size={18} color={theme.TEXT_TERNARY} />
        </HStack>
      </Pressable>
      <SelectSheet
        isOpen={moChonVung}
        tieuDe="Vùng lương tối thiểu chung"
        options={DS_VUNG_LUONG.map((item) => ({
          value: item,
          label: VUNG_LUONG_LABEL[item],
          moTa: VUNG_LUONG_MO_TA[item],
        }))}
        value={vung}
        onChange={setVung}
        onClose={() => setMoChonVung(false)}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ngày nhận lương: ${nhanNgayLuong(ngayLuong.ngay)}, bấm để đổi`}
        onPress={() => setMoNgayLuong(true)}
        className="border-t border-border pt-3 active:opacity-70"
      >
        <HStack className="items-center gap-3">
          <Ionicon name="calendar-outline" size={22} color={theme.PRIMARY} />
          <VStack className="flex-1">
            <Text className="font-medium">Ngày nhận lương</Text>
            <Text size="sm" className="text-muted-foreground">
              {ky ? `Lần tới: ${formatNgayDuong(ky.toi)}` : 'Đặt để đếm ngược ở Trang chủ'}
            </Text>
          </VStack>
          <Text size="sm" className="font-medium text-primary">
            {nhanNgayLuong(ngayLuong.ngay)}
          </Text>
          <Ionicon name="chevron-down" size={18} color={theme.TEXT_TERNARY} />
        </HStack>
      </Pressable>
      <PaydaySheet isOpen={moNgayLuong} onClose={() => setMoNgayLuong(false)} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Người phụ thuộc: ${moTaPhuThuoc}`}
        onPress={() => navigation.navigate(SCREENS_NAME.DEPENDENT_LIST)}
        className="border-t border-border pt-3 active:opacity-70"
      >
        <HStack className="items-center gap-3">
          <Ionicon name="people-outline" size={22} color={theme.PRIMARY} />
          <VStack className="flex-1">
            <Text className="font-medium">Người phụ thuộc</Text>
            <Text size="sm" className="text-muted-foreground">
              Giảm trừ gia cảnh · {moTaPhuThuoc}
            </Text>
          </VStack>
          <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
        </HStack>
      </Pressable>
    </VStack>
  );
}
