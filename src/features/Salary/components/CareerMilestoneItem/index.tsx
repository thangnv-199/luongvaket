import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { ELOAI_MOC_SU_NGHIEP, ELOAI_MOC_TU_THEM, IMocSuNghiep } from '../../services';
import { formatSoTien, formatPhanTram, isoSangThangHienThi } from '../../utils';

const ICON_LOAI: Record<ELOAI_MOC_SU_NGHIEP, IoniconProps['name']> = {
  [ELOAI_MOC_SU_NGHIEP.BAT_DAU]: 'flag-outline',
  [ELOAI_MOC_SU_NGHIEP.VAO_CONG_TY]: 'business-outline',
  [ELOAI_MOC_SU_NGHIEP.DOI_VI_TRI]: 'swap-horizontal-outline',
  [ELOAI_MOC_SU_NGHIEP.NGHI_VIEC]: 'exit-outline',
  [ELOAI_MOC_SU_NGHIEP.KHOANG_NGHI]: 'pause-circle-outline',
  [ELOAI_MOC_SU_NGHIEP.THAY_DOI_LUONG]: 'cash-outline',
  [ELOAI_MOC_SU_NGHIEP.THUONG]: 'gift-outline',
  [ELOAI_MOC_SU_NGHIEP.THAM_NIEN]: 'trophy-outline',
  [ELOAI_MOC_SU_NGHIEP.TU_THEM]: 'star-outline',
};

const ICON_TU_THEM: Record<ELOAI_MOC_TU_THEM, IoniconProps['name']> = {
  [ELOAI_MOC_TU_THEM.CHUNG_CHI]: 'ribbon-outline',
  [ELOAI_MOC_TU_THEM.KHEN_THUONG]: 'medal-outline',
  [ELOAI_MOC_TU_THEM.DU_AN]: 'rocket-outline',
  [ELOAI_MOC_TU_THEM.HOC_TAP]: 'school-outline',
  [ELOAI_MOC_TU_THEM.KHAC]: 'star-outline',
};

/** Icon của 1 mốc (mốc tự thêm theo loại tự thêm), dùng chung với thẻ Sự nghiệp ở Trang chủ */
export const iconMocSuNghiep = (moc: IMocSuNghiep) =>
  moc.loaiTuThem ? ICON_TU_THEM[moc.loaiTuThem] : ICON_LOAI[moc.loai];

interface ICareerMilestoneItemProps {
  moc: IMocSuNghiep;
  isLast: boolean;
  hienLuong: boolean;
  onPress?: () => void;
}

/**
 * @component
 * @description 1 mốc trên Timeline sự nghiệp: chấm icon + đường nối, tiêu đề, % thay đổi lương,
 * mô tả, tháng, tiền thưởng (ẩn/hiện theo nút mắt). Khoảng nghỉ: đường nét đứt, chữ mờ
 */
export default function CareerMilestoneItem({
  moc,
  isLast,
  hienLuong,
  onPress,
}: ICareerMilestoneItemProps) {
  const theme = useAppTheme();
  const khoangNghi = moc.loai === ELOAI_MOC_SU_NGHIEP.KHOANG_NGHI;
  const icon = iconMocSuNghiep(moc);

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      className="flex-row gap-3 active:opacity-70"
    >
      {/* Chấm + đường nối xuống mốc sau */}
      <VStack className="w-9 items-center">
        <Box
          className={`h-9 w-9 items-center justify-center rounded-full ${
            khoangNghi ? 'border border-dashed border-border' : 'bg-primary/10'
          }`}
        >
          <Ionicon name={icon} size={18} color={khoangNghi ? theme.TEXT_TERNARY : theme.PRIMARY} />
        </Box>
        {!isLast && (
          <Box
            className={`w-0 flex-1 border-l-2 ${
              khoangNghi ? 'border-dashed border-border' : 'border-primary/20'
            }`}
          />
        )}
      </VStack>

      <VStack className="flex-1 gap-0.5 pb-5 pt-1.5">
        <HStack className="items-start gap-2">
          <Text className={`flex-1 font-medium ${khoangNghi ? 'text-muted-foreground' : ''}`}>
            {moc.tieuDe}
          </Text>
          {moc.phanTram !== null && moc.phanTram !== 0 && (
            <Text
              size="sm"
              className={`font-semibold ${
                moc.phanTram > 0 ? 'text-success-green' : 'text-destructive'
              }`}
            >
              {formatPhanTram(moc.phanTram)}
            </Text>
          )}
          {moc.soTien !== null && (
            <Text size="sm" className="font-semibold">
              {formatSoTien(moc.soTien, hienLuong)}
            </Text>
          )}
        </HStack>
        {!!moc.moTa && (
          <Text size="sm" className="text-muted-foreground">
            {moc.moTa}
          </Text>
        )}
        <Text size="xs" className="text-muted-foreground">
          {isoSangThangHienThi(moc.thang)}
        </Text>
      </VStack>
    </Pressable>
  );
}
