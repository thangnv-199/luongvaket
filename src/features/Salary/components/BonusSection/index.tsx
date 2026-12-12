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
import { hienLuongAtom, LOAI_THU_NHAP_KHAC_LABEL, useGetDanhSachThuNhapKhac } from '../../services';
import { formatSoTien, isoSangThangHienThi } from '../../utils';

interface IBonusSectionProps {
  /** null = nơi làm việc chưa lưu (form thêm mới): bấm thêm => gọi luuTruoc lấy id trước */
  noiLamViecId: number | null;
  /** Lưu nơi làm việc trước khi thêm, trả về id (null = form chưa hợp lệ / lỗi) */
  luuTruoc?: () => Promise<number | null>;
}

/**
 * @component
 * @description Mục "Thưởng / Khác" trong form nơi làm việc (dưới mục Lương): thưởng, lương
 * tháng 13, phụ cấp... của vị trí này (mới nhất trước). Bấm 1 dòng để sửa, nút thêm để thêm khoản
 * mới. Tính vào thống kê thu nhập
 */
export default function BonusSection({ noiLamViecId, luuTruoc }: IBonusSectionProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hienLuong = useAtomValue(hienLuongAtom);
  const { data: dsKhac } = useGetDanhSachThuNhapKhac();

  const dsViTri = useMemo(
    // Chưa lưu => chưa có khoản nào (không lọc theo null: null = thu nhập ngoài công ty)
    () =>
      (noiLamViecId ? dsKhac?.filter((item) => item.noiLamViecId === noiLamViecId) : null) ?? [],
    [dsKhac, noiLamViecId]
  );

  const themKhoan = async () => {
    const id = noiLamViecId ?? (await luuTruoc?.());
    if (id) navigation.navigate(SCREENS_NAME.OTHER_INCOME_FORM, { noiLamViecId: id });
  };

  return (
    <VStack space="sm">
      <VStack>
        <Text className="font-semibold text-muted-foreground">Thưởng / Khác</Text>
        <Text size="xs" className="text-muted-foreground">
          Thưởng, lương tháng 13, phụ cấp... nhận từ công ty (số tiền thực nhận)
        </Text>
      </VStack>

      <VStack className="rounded-xl bg-secondary px-4 py-1">
        {dsViTri.map((item) => (
          <Fragment key={item.id}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Sửa ${LOAI_THU_NHAP_KHAC_LABEL[item.loai]} ${isoSangThangHienThi(
                item.thang
              )}`}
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
        ))}

        <Pressable
          accessibilityRole="button"
          onPress={themKhoan}
          className="flex-row items-center gap-2 py-3 active:opacity-60"
        >
          <Ionicon name="add-circle-outline" size={20} color={theme.PRIMARY} />
          <Text className="font-medium text-primary">Thêm thưởng / khác</Text>
        </Pressable>
      </VStack>
    </VStack>
  );
}
