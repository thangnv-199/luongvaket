import { useMemo } from 'react';
import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Heading } from 'src/components/ui/heading';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { useGetThongTinCaNhan } from 'src/features/Account/services';
import ToggleSalaryButton from 'src/features/Salary/components/ToggleSalaryButton';
import { useGetDanhSachNoiLamViec } from 'src/features/Salary/services';
import { canChiNam, canChiNgay, duongSangAm, formatNgayAm, ngayLeAm } from 'src/utils/amLich';
import useHomNay from '../../hooks/useHomNay';
import {
  buoiTrongNgay,
  chuCaiAvatar,
  formatGioPhut,
  formatNgayDuong,
  loiChao,
  TBuoi,
  tenGoi,
} from '../../utils/home';
import { tuoiSinhNhat } from '../../utils/nhacViec';
import { phanTichSuNghiep } from '../../utils/suNghiep';

const ICON_BUOI: Record<TBuoi, IoniconProps['name']> = {
  sang: 'partly-sunny',
  trua: 'sunny',
  chieu: 'cloudy',
  toi: 'moon',
};

/**
 * @component
 * @description Đầu Trang chủ, trong 1 khối nền vàng nhạt: avatar chữ cái đầu của tên gọi (chưa nhập
 * họ tên => icon người + gợi ý nhập; chạm => Thông tin cá nhân), lời chào theo buổi kèm icon buổi
 * (sáng / trưa / chiều / tối) + đầy đủ họ tên, nút mắt ẩn/hiện số tiền; dưới vạch ngăn: giờ phút + ngày
 * dương, ngày âm lịch + can chi ngày/năm, nhãn ngày lễ âm (Tết, rằm, mùng 1...), lời chúc sinh nhật
 * (ngày sinh ở Thông tin cá nhân), khi tháng này tròn mốc thâm niên / tròn năm ở công ty đang làm
 */
export default function GreetingHeader() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const homNay = useHomNay();
  const { data: thongTin } = useGetThongTinCaNhan();
  const ten = tenGoi(thongTin?.hoTen);
  const hoTen = thongTin?.hoTen?.trim().replace(/\s+/g, ' ') || null;
  const chuCai = chuCaiAvatar(thongTin?.hoTen);
  const buoi = buoiTrongNgay(homNay.getHours());

  const ngayAm = useMemo(() => duongSangAm(homNay), [homNay]);
  const le = ngayLeAm(ngayAm);
  const { data: dsNoiLamViec } = useGetDanhSachNoiLamViec();
  // homNay đổi mỗi phút => tháng mới tự tính lại
  const dsKyNiem = useMemo(
    () => phanTichSuNghiep(dsNoiLamViec ?? []).dsKyNiem,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dsNoiLamViec, homNay.getMonth()]
  );
  const tuoi = tuoiSinhNhat(thongTin?.ngaySinh, homNay);
  const dsLoiChuc = [
    ...(tuoi
      ? [
          {
            text: `Chúc mừng sinh nhật tuổi ${tuoi}${ten ? `, ${ten}` : ''}! 🎂`,
            icon: 'gift' as const,
          },
        ]
      : []),
    ...dsKyNiem.map((text) => ({ text: `${text} 🎉`, icon: 'sparkles' as const })),
  ];

  return (
    <VStack className="mb-5 rounded-2xl bg-primary-soft p-4">
      <HStack className="items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={chuCai ? 'Thông tin cá nhân' : 'Nhập thông tin cá nhân'}
          onPress={() => navigation.navigate(SCREENS_NAME.PERSONAL_INFO)}
          className="h-12 w-12 items-center justify-center rounded-full bg-primary active:opacity-70"
        >
          {chuCai ? (
            <Text size="xl" className="font-bold text-primary-foreground">
              {chuCai}
            </Text>
          ) : (
            <Ionicon name="person" size={24} color={theme.PRIMARY_FOREGROUND} />
          )}
        </Pressable>

        <VStack className="flex-1">
          <HStack className="items-center gap-1.5">
            <Ionicon name={ICON_BUOI[buoi]} size={14} color={theme.PRIMARY} />
            <Text size="sm" className="text-muted-foreground">
              {loiChao(homNay.getHours())}
            </Text>
          </HStack>
          {hoTen ? (
            <Heading size="lg" numberOfLines={2}>
              {hoTen}
            </Heading>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate(SCREENS_NAME.PERSONAL_INFO)}
              className="active:opacity-60"
            >
              <Text size="sm" className="font-medium text-primary">
                Nhập tên để app gọi bạn ›
              </Text>
            </Pressable>
          )}
        </VStack>
        <ToggleSalaryButton />
      </HStack>

      <VStack className="mt-3 border-t border-primary/15 pt-3">
        <HStack className="items-center gap-x-1.5">
          <Ionicon name="time-outline" size={14} color={theme.TEXT_SECONDARY} />
          <Text size="xs" className="text-muted-foreground">
            <Text size="xs" className="font-semibold text-foreground">
              {formatGioPhut(homNay)}
            </Text>
            {' · '}
            {formatNgayDuong(homNay)}
          </Text>
        </HStack>
        <HStack className="mt-1 flex-wrap items-center gap-x-1.5 gap-y-1">
          <Ionicon name="moon-outline" size={14} color={theme.TEXT_SECONDARY} />
          <Text size="xs" className="text-muted-foreground">
            {formatNgayAm(ngayAm)} âm lịch · ngày {canChiNgay(ngayAm.jd)}, năm{' '}
            {canChiNam(ngayAm.nam)}
          </Text>
          {!!le && (
            <Box className="rounded-full bg-background px-2 py-0.5">
              <Text size="xs" className="font-medium text-primary">
                {le}
              </Text>
            </Box>
          )}
        </HStack>
        {dsLoiChuc.map((loiChuc) => (
          <HStack
            key={loiChuc.text}
            className="mt-2 items-center gap-2 self-start rounded-full bg-background px-3 py-1"
          >
            <Ionicon name={loiChuc.icon} size={14} color={theme.PRIMARY} />
            <Text size="xs" className="font-medium text-primary">
              {loiChuc.text}
            </Text>
          </HStack>
        ))}
      </VStack>
    </VStack>
  );
}
