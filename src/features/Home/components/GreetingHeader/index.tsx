import { useMemo } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Heading } from 'src/components/ui/heading';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { useGetThongTinCaNhan } from 'src/features/Account/services';
import ToggleSalaryButton from 'src/features/Work/components/ToggleSalaryButton';
import { useGetDanhSachNoiLamViec } from 'src/features/Work/services';
import { canChiNam, canChiNgay, duongSangAm, formatNgayAm, ngayLeAm } from 'src/utils/amLich';
import useHomNay from '../../hooks/useHomNay';
import { formatGioPhut, formatNgayDuong, loiChao, tenGoi } from '../../utils/home';
import { phanTichSuNghiep } from '../../utils/suNghiep';

/**
 * @component
 * @description Đầu Trang chủ: lời chào theo giờ (kèm tên gọi nếu đã nhập họ tên), ngay dưới là giờ
 * phút + ngày dương, rồi ngày âm lịch + can chi ngày/năm, nhãn ngày lễ âm (Tết, rằm, mùng 1...), lời
 * chúc khi tháng này tròn mốc thâm niên / tròn năm ở công ty đang làm. Nút mắt ẩn/hiện số tiền
 */
export default function GreetingHeader() {
  const theme = useAppTheme();
  const homNay = useHomNay();
  const { data: thongTin } = useGetThongTinCaNhan();
  const ten = tenGoi(thongTin?.hoTen);

  const ngayAm = useMemo(() => duongSangAm(homNay), [homNay]);
  const le = ngayLeAm(ngayAm);
  const { data: dsNoiLamViec } = useGetDanhSachNoiLamViec();
  // homNay đổi mỗi phút => tháng mới tự tính lại
  const dsKyNiem = useMemo(
    () => phanTichSuNghiep(dsNoiLamViec ?? []).dsKyNiem,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dsNoiLamViec, homNay.getMonth()]
  );

  return (
    <HStack className="mb-5 items-start justify-between gap-2">
      <VStack className="flex-1">
        <Heading size="xl" className="mb-1.5">
          {loiChao(homNay.getHours())}
          {ten ? `, ${ten}` : ''}
        </Heading>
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
        <HStack className="mt-0.5 flex-wrap items-center gap-x-1.5 gap-y-1">
          <Ionicon name="moon-outline" size={14} color={theme.TEXT_SECONDARY} />
          <Text size="xs" className="text-muted-foreground">
            {formatNgayAm(ngayAm)} âm lịch · ngày {canChiNgay(ngayAm.jd)}, năm{' '}
            {canChiNam(ngayAm.nam)}
          </Text>
          {!!le && (
            <Box className="rounded-full bg-primary-soft px-2 py-0.5">
              <Text size="xs" className="font-medium text-primary">
                {le}
              </Text>
            </Box>
          )}
        </HStack>
        {dsKyNiem.map((loiChuc) => (
          <HStack
            key={loiChuc}
            className="mt-2 items-center gap-2 self-start rounded-full bg-primary-soft px-3 py-1"
          >
            <Ionicon name="sparkles" size={14} color={theme.PRIMARY} />
            <Text size="xs" className="font-medium text-primary">
              {loiChuc} 🎉
            </Text>
          </HStack>
        ))}
      </VStack>
      <ToggleSalaryButton />
    </HStack>
  );
}
