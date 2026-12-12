import { useAtomValue } from 'jotai';
import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { formatTien } from 'src/features/Investment/utils/common';
import { hienLuongAtom } from 'src/features/Work/services';
import useHomNay from '../../hooks/useHomNay';
import { formatLucThem, IDichHoatDong, IHoatDong, TLoaiHoatDong } from '../../utils/hoatDong';

const ICON_HOAT_DONG: Record<TLoaiHoatDong, IoniconProps['name']> = {
  mua: 'add-circle-outline',
  ban: 'remove-circle-outline',
  nhap_giao_dich: 'download-outline',
  noi_lam_viec: 'business-outline',
  muc_luong: 'cash-outline',
  thu_nhap_khac: 'gift-outline',
  moc_tu_them: 'star-outline',
};

/**
 * @component
 * @description Thẻ "Hoạt động gần đây" ở Trang chủ, cùng khung với các thẻ khác: mỗi hoạt động 1 dòng
 * (icon theo loại, tiêu đề, mô tả, số tiền + lúc thêm bên phải). Chạm => màn sửa tương ứng (nhập từ
 * file => màn danh mục)
 */
export default function RecentActivityCard({ ds }: { ds: IHoatDong[] }) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);
  const homNay = useHomNay();

  const moDich = (dich: IDichHoatDong) => {
    switch (dich.manHinh) {
      case 'giaoDich':
        return navigation.navigate(SCREENS_NAME.ASSET_TRANSACTION_FORM, {
          loaiTaiSan: dich.loaiTaiSan,
          giaoDichId: dich.giaoDichId,
        });
      case 'danhMuc':
        return navigation.navigate(SCREENS_NAME.ASSET_PORTFOLIO, { loaiTaiSan: dich.loaiTaiSan });
      case 'noiLamViec':
        return navigation.navigate(SCREENS_NAME.WORKPLACE_FORM, {
          noiLamViecId: dich.noiLamViecId,
        });
      case 'mucLuong':
        return navigation.navigate(SCREENS_NAME.SALARY_FORM, {
          noiLamViecId: dich.noiLamViecId,
          mucLuongId: dich.mucLuongId,
        });
      case 'thuNhapKhac':
        return navigation.navigate(SCREENS_NAME.OTHER_INCOME_FORM, {
          thuNhapKhacId: dich.thuNhapKhacId,
        });
      case 'mocTuThem':
        return navigation.navigate(SCREENS_NAME.CAREER_MILESTONE_FORM, { mocId: dich.mocId });
    }
  };

  return (
    <VStack className="gap-2">
      <Text className="font-semibold">Hoạt động gần đây</Text>
      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {ds.map((item, index) => (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={`${item.tieuDe}, ${item.moTa}`}
            onPress={() => moDich(item.dich)}
            className={`flex-row items-center gap-3 py-3 active:opacity-60 ${
              index ? 'border-t border-border' : ''
            }`}
          >
            <Box className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Ionicon name={ICON_HOAT_DONG[item.loai]} size={22} color={theme.PRIMARY} />
            </Box>

            <VStack className="flex-1">
              <Text className="font-semibold" numberOfLines={1}>
                {item.tieuDe}
              </Text>
              <Text size="xs" className="text-muted-foreground" numberOfLines={1}>
                {item.moTa}
              </Text>
            </VStack>

            <VStack className="items-end">
              {item.soTien && (
                <Text size="sm" className="font-semibold">
                  {formatTien(item.soTien.giaTri, hien, item.soTien.tienTe)}
                </Text>
              )}
              <Text size="xs" className="text-muted-foreground">
                {formatLucThem(item.luc, homNay)}
              </Text>
            </VStack>
          </Pressable>
        ))}
      </VStack>
    </VStack>
  );
}
