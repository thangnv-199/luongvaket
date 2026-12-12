import { useAtomValue } from 'jotai';
import { Fragment, useMemo } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom, IThuNhapKhac, LOAI_THU_NHAP_KHAC_LABEL } from '../../services';
import { formatSoTien, isoSangThangHienThi } from '../../utils';

interface IOtherIncomeSectionProps {
  dsKhac: IThuNhapKhac[]; // mới nhất trước, lọc lấy khoản không gắn nơi làm việc
  /** null = toàn bộ */
  nam: number | null;
  /** Tháng gợi ý khi thêm mới (YYYY-MM) */
  thangGoiY: string;
}

/**
 * @component
 * @description Danh sách thu nhập ngoài công ty trong kỳ (mới nhất trước): tháng, loại, ghi chú,
 * số tiền. Bấm 1 dòng để sửa, nút thêm để thêm khoản mới. Thưởng/khác từ công ty nhập ở form Nơi
 * làm việc (BonusSection)
 */
export default function OtherIncomeSection({ dsKhac, nam, thangGoiY }: IOtherIncomeSectionProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hienLuong = useAtomValue(hienLuongAtom);

  const dsTrongKy = useMemo(
    () =>
      dsKhac.filter(
        (item) => item.noiLamViecId === null && (nam === null || item.thang.startsWith(`${nam}-`))
      ),
    [dsKhac, nam]
  );

  return (
    <VStack space="sm">
      <VStack>
        <Text className="font-semibold text-muted-foreground">Thu nhập ngoài công ty</Text>
        <Text size="xs" className="text-muted-foreground">
          Làm thêm, freelance, cho thuê, đầu tư... (số tiền thực nhận). Thưởng, lương tháng 13 nhập
          ở Nơi làm việc
        </Text>
      </VStack>

      <VStack className="rounded-xl bg-secondary px-4 py-1">
        {dsTrongKy.map((item) => {
          return (
            <Fragment key={item.id}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sửa ${
                  LOAI_THU_NHAP_KHAC_LABEL[item.loai]
                } ${isoSangThangHienThi(item.thang)}`}
                onPress={() =>
                  navigation.navigate(SCREENS_NAME.OTHER_INCOME_FORM, { thuNhapKhacId: item.id })
                }
                className="py-2.5 active:opacity-60"
              >
                <HStack className="items-center gap-2">
                  <Text className="w-[72px] text-muted-foreground">
                    {isoSangThangHienThi(item.thang)}
                  </Text>
                  <Text className="flex-1 font-medium" numberOfLines={1}>
                    {LOAI_THU_NHAP_KHAC_LABEL[item.loai]}
                  </Text>
                  <Text className="font-medium">{formatSoTien(item.soTien, hienLuong)}</Text>
                </HStack>
                {!!item.ghiChu && (
                  <Text size="sm" numberOfLines={1} className="ml-[80px] text-muted-foreground">
                    {item.ghiChu}
                  </Text>
                )}
              </Pressable>
              <Divider className="opacity-50" />
            </Fragment>
          );
        })}

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate(SCREENS_NAME.OTHER_INCOME_FORM, { thang: thangGoiY })}
          className="flex-row items-center gap-2 py-3 active:opacity-60"
        >
          <Ionicon name="add-circle-outline" size={20} color={theme.PRIMARY} />
          <Text className="font-medium text-primary">Thêm thu nhập</Text>
        </Pressable>
      </VStack>
    </VStack>
  );
}
