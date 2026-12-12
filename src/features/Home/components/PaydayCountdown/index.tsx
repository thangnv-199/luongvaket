import { useAtomValue } from 'jotai';
import { useState } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import PaydaySheet from 'src/features/Account/components/PaydaySheet';
import { ngayNhanLuongAtom } from 'src/features/Salary/services';
import { kyNhanLuong } from 'src/features/Salary/utils/payday';
import useHomNay from '../../hooks/useHomNay';
import { formatThuNgayThang, loiDemNguocLuong } from '../../utils/home';

/**
 * @component
 * @description Dòng đếm ngược ngày nhận lương trong thẻ Lương ở Trang chủ (cùng kiểu dòng tháng /
 * năm): số ngày còn lại, ngày nhận (đã áp quy tắc cuối tuần), thanh tiến độ của kỳ lương (từ lần nhận
 * trước tới lần tới). Chạm => sửa ngày nhận lương (PaydaySheet). Chưa đặt ngày nhận lương (tab Tài
 * khoản › Tính toán) => không hiện
 * @param coVachTren - có dòng phía trên => kẻ vạch ngăn
 */
export default function PaydayCountdown({ coVachTren }: { coVachTren?: boolean }) {
  const theme = useAppTheme();
  const homNay = useHomNay();
  const cauHinh = useAtomValue(ngayNhanLuongAtom);
  const [moSua, setMoSua] = useState(false);
  const ky = kyNhanLuong(cauHinh, homNay);
  if (!ky) return null;
  const homNayNhan = ky.conNgay === 0;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={loiDemNguocLuong(ky.conNgay)}
        onPress={() => setMoSua(true)}
        className={`flex-row items-center gap-3 py-3 active:opacity-60 ${
          coVachTren ? 'border-t border-border' : ''
        }`}
      >
        <Box className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Ionicon name="wallet-outline" size={22} color={theme.PRIMARY} />
        </Box>

        <VStack className="flex-1 gap-1">
          <VStack>
            <Text className="font-semibold">{loiDemNguocLuong(ky.conNgay)}</Text>
            {!homNayNhan && (
              <Text size="xs" className="text-muted-foreground">
                {formatThuNgayThang(ky.toi)}
              </Text>
            )}
          </VStack>
          <Box className="h-1.5 overflow-hidden rounded-full bg-primary/15">
            <Box
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.round(ky.tienDo * 100)}%` }}
            />
          </Box>
        </VStack>
        <Ionicon name="chevron-forward" size={16} color={theme.TEXT_TERNARY} />
      </Pressable>
      <PaydaySheet isOpen={moSua} onClose={() => setMoSua(false)} />
    </>
  );
}
