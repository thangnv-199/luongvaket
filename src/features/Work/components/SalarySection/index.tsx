import { useAtomValue } from 'jotai';
import { Fragment, useMemo } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom, LOAI_LUONG_LABEL, useGetDanhSachMucLuong } from '../../services';
import {
  formatLuong,
  formatPhanTram,
  isoSangThangHienThi,
  phanTramSoVoiMucTruoc,
} from '../../utils';
import ToggleSalaryButton from '../ToggleSalaryButton';

interface ISalarySectionProps {
  noiLamViecId: number;
}

/**
 * @component
 * @description Mục "Lương" trong form sửa nơi làm việc: lịch sử mức lương (mới nhất trước) +
 * % thay đổi so với mức trước cùng loại. Bấm 1 dòng để sửa, nút thêm để thêm mức mới
 */
export default function SalarySection({ noiLamViecId }: ISalarySectionProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hienLuong = useAtomValue(hienLuongAtom);
  const { data: dsLuong } = useGetDanhSachMucLuong();

  const dsLuongViTri = useMemo(
    () => dsLuong?.filter((item) => item.noiLamViecId === noiLamViecId) ?? [],
    [dsLuong, noiLamViecId]
  );
  const phanTram = useMemo(() => phanTramSoVoiMucTruoc(dsLuongViTri), [dsLuongViTri]);

  return (
    <VStack space="sm">
      <HStack className="items-center">
        <Text className="flex-1 font-semibold text-muted-foreground">Lương</Text>
        {dsLuongViTri.length > 0 && <ToggleSalaryButton />}
      </HStack>

      <VStack className="rounded-xl bg-secondary px-4 py-1">
        {dsLuongViTri.map((item) => {
          const thayDoi = phanTram.get(item.id);
          return (
            <Fragment key={item.id}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sửa mức lương từ ${isoSangThangHienThi(item.tuThang)}`}
                onPress={() =>
                  navigation.navigate(SCREENS_NAME.SALARY_FORM, {
                    noiLamViecId,
                    mucLuongId: item.id,
                  })
                }
                className="py-2.5 active:opacity-60"
              >
                <HStack className="items-center gap-2">
                  <Text className="w-[72px] text-muted-foreground">
                    {isoSangThangHienThi(item.tuThang)}
                  </Text>
                  <Text className="flex-1 font-medium">
                    {formatLuong(item.soTien, hienLuong)}{' '}
                    <Text size="sm" className="text-muted-foreground">
                      ({LOAI_LUONG_LABEL[item.loai]})
                    </Text>
                  </Text>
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
          onPress={() => navigation.navigate(SCREENS_NAME.SALARY_FORM, { noiLamViecId })}
          className="flex-row items-center gap-2 py-3 active:opacity-60"
        >
          <Box>
            <Ionicon name="add-circle-outline" size={20} color={theme.PRIMARY} />
          </Box>
          <Text className="font-medium text-primary">Thêm mức lương</Text>
        </Pressable>
      </VStack>
    </VStack>
  );
}
