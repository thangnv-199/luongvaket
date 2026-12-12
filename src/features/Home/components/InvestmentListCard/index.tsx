import { useAtomValue } from 'jotai';
import { Ionicon, MaterialCommunityIcon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { TLoaiDauTu } from 'src/features/Investment/services';
import {
  formatLaiLo,
  formatPhanTramLai,
  formatSoLuong,
  formatTien,
  mauLaiLo,
} from 'src/features/Investment/utils/common';
import { hienLuongAtom } from 'src/features/Work/services';
import type useTaiSanDauTu from '../../hooks/useTaiSanDauTu';
import { phanTramBienDong } from '../../utils/home';

interface IInvestmentListCardProps {
  dsLoai: TLoaiDauTu[];
  taiSan: ReturnType<typeof useTaiSanDauTu>;
}

/**
 * @component
 * @description Thẻ "Đầu tư" ở Trang chủ: mỗi danh mục có giao dịch 1 dòng, theo tiền tệ của danh
 * mục (vàng, bạc: đồng; tiền số: USDT, không quy đổi, không cộng tổng): giá trị đang giữ, lãi/lỗ tạm
 * tính, biến động 24h. Không còn giữ => lãi/lỗ đã chốt. Chạm dòng => màn danh mục
 */
export default function InvestmentListCard({ dsLoai, taiSan }: IInvestmentListCardProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);

  return (
    <VStack className="gap-1 rounded-2xl bg-secondary px-4 pb-1 pt-4">
      <Text size="sm" className="font-medium text-muted-foreground">
        Đầu tư
      </Text>
      {dsLoai.map((loai, index) => {
        const { cauHinh, dsDangGiu, tong, tongSoLuong } = taiSan.theoLoai[loai];
        const tienTe = cauHinh.tienTe;
        const bienDong = dsDangGiu.length ? taiSan.layBienDong24h(loai) : null;
        const phanTram24h = phanTramBienDong(bienDong, tong.giaTri);

        return (
          <Pressable
            key={loai}
            accessibilityRole="button"
            accessibilityLabel={cauHinh.ten}
            onPress={() => navigation.navigate(SCREENS_NAME.ASSET_PORTFOLIO, { loaiTaiSan: loai })}
            className={`flex-row items-center gap-3 py-3 active:opacity-60 ${
              index ? 'border-t border-border' : ''
            }`}
          >
            <Box className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <MaterialCommunityIcon name={cauHinh.icon} size={22} color={theme.PRIMARY} />
            </Box>

            <VStack className="flex-1">
              <Text className="font-semibold">{cauHinh.ten}</Text>
              <Text size="xs" className="text-muted-foreground">
                {!dsDangGiu.length
                  ? 'Không còn giữ'
                  : cauHinh.donViTheoSanPham
                  ? `${dsDangGiu.length} coin`
                  : formatSoLuong(tongSoLuong, cauHinh)}
              </Text>
            </VStack>

            <VStack className="items-end">
              {dsDangGiu.length ? (
                <>
                  <Text className="font-semibold">{formatTien(tong.giaTri, hien, tienTe)}</Text>
                  <Text size="xs" className={mauLaiLo(tong.laiTamTinh)}>
                    {formatLaiLo(tong.laiTamTinh, hien, tienTe)} ({formatPhanTramLai(tong.phanTram)}
                    )
                  </Text>
                  {bienDong !== null && phanTram24h !== null && (
                    <Text size="xs" className="text-muted-foreground">
                      24h{' '}
                      <Text size="xs" className={mauLaiLo(bienDong)}>
                        {formatPhanTramLai(phanTram24h)}
                      </Text>
                    </Text>
                  )}
                </>
              ) : (
                <Text size="xs" className="text-muted-foreground">
                  Đã chốt{' '}
                  <Text size="xs" className={mauLaiLo(tong.laiDaChot)}>
                    {formatLaiLo(tong.laiDaChot, hien, tienTe)}
                  </Text>
                </Text>
              )}
            </VStack>
            <Ionicon name="chevron-forward" size={16} color={theme.TEXT_TERNARY} />
          </Pressable>
        );
      })}
    </VStack>
  );
}
