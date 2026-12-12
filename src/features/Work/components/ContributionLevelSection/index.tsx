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
import { hienLuongAtom, useGetDanhSachMucDong } from '../../services';
import { formatSoTien, formatPhanTram, isoSangThangHienThi } from '../../utils';
import { phanTramMucDongSoVoiMucTruoc } from '../../utils/socialInsurance';
import ToggleSalaryButton from '../ToggleSalaryButton';

interface IContributionLevelSectionProps {
  quaTrinhDongId: number;
}

/**
 * @component
 * @description Mục "Mức lương đóng" trong form sửa quá trình đóng BHXH: lịch sử mức đóng (mới
 * nhất trước) + % thay đổi so với mức trước. Bấm 1 dòng để sửa, nút thêm để thêm mức mới
 */
export default function ContributionLevelSection({
  quaTrinhDongId,
}: IContributionLevelSectionProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hienLuong = useAtomValue(hienLuongAtom);
  const { data: dsMucDong } = useGetDanhSachMucDong();

  const dsMucDongQuaTrinh = useMemo(
    () => dsMucDong?.filter((item) => item.quaTrinhDongId === quaTrinhDongId) ?? [],
    [dsMucDong, quaTrinhDongId]
  );
  const phanTram = useMemo(
    () => phanTramMucDongSoVoiMucTruoc(dsMucDongQuaTrinh),
    [dsMucDongQuaTrinh]
  );

  return (
    <VStack space="sm">
      <HStack className="items-center">
        <VStack className="flex-1">
          <Text className="font-semibold text-muted-foreground">Mức lương đóng</Text>
          <Text size="xs" className="text-muted-foreground">
            Xem trên VssID; thường thấp hơn lương thực nhận
          </Text>
        </VStack>
        {dsMucDongQuaTrinh.length > 0 && <ToggleSalaryButton />}
      </HStack>

      <VStack className="rounded-xl bg-secondary px-4 py-1">
        {dsMucDongQuaTrinh.map((item) => {
          const thayDoi = phanTram.get(item.id);
          return (
            <Fragment key={item.id}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sửa mức đóng từ ${isoSangThangHienThi(item.tuThang)}`}
                onPress={() =>
                  navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_LEVEL_FORM, {
                    quaTrinhDongId,
                    mucDongId: item.id,
                  })
                }
                className="py-2.5 active:opacity-60"
              >
                <HStack className="items-center gap-2">
                  <Text className="w-[72px] text-muted-foreground">
                    {isoSangThangHienThi(item.tuThang)}
                  </Text>
                  <Text className="flex-1 font-medium">{formatSoTien(item.soTien, hienLuong)}</Text>
                  {thayDoi !== undefined && (
                    <Text
                      size="sm"
                      className={`font-medium ${
                        thayDoi > 0
                          ? 'text-success-green'
                          : thayDoi < 0
                          ? 'text-destructive'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {formatPhanTram(thayDoi)}
                    </Text>
                  )}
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
          onPress={() =>
            navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_LEVEL_FORM, { quaTrinhDongId })
          }
          className="flex-row items-center gap-2 py-3 active:opacity-60"
        >
          <Ionicon name="add-circle-outline" size={20} color={theme.PRIMARY} />
          <Text className="font-medium text-primary">Thêm mức đóng</Text>
        </Pressable>
      </VStack>
    </VStack>
  );
}
