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
import { formatSoLuong, formatTien } from 'src/features/Investment/utils/common';
import { hienLuongAtom } from 'src/features/Work/services';
import type useTaiSanDauTu from '../../hooks/useTaiSanDauTu';

interface IInvestmentListCardProps {
  dsLoai: TLoaiDauTu[];
  taiSan: ReturnType<typeof useTaiSanDauTu>;
}

/**
 * @component
 * @description Thẻ "Đầu tư" ở Trang chủ: mỗi danh mục đang hiện ở tab Đầu tư 1 dòng (đúng thứ tự
 * tab Đầu tư, kể cả danh mục chưa có giao dịch => "Chưa có giao dịch") (số lượng đang giữ + số
 * tiền đã đầu tư = vốn của phần đang giữ, kèm số lần tích luỹ = số giao dịch mua), theo tiền tệ của danh mục (vàng, bạc: đồng; tiền số: USDT,
 * không quy đổi, không cộng tổng). Không hiện giá trị / lãi lỗ / biến động. Chạm dòng => màn danh mục
 */
export default function InvestmentListCard({ dsLoai, taiSan }: IInvestmentListCardProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);

  return (
    <VStack className="gap-2">
      <Text className="font-semibold">Đầu tư</Text>
      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {dsLoai.map((loai, index) => {
          const { cauHinh, dsDangGiu, tong, tongSoLuong, soLanMua } = taiSan.theoLoai[loai];

          return (
            <Pressable
              key={loai}
              accessibilityRole="button"
              accessibilityLabel={cauHinh.ten}
              onPress={() =>
                navigation.navigate(SCREENS_NAME.ASSET_PORTFOLIO, { loaiTaiSan: loai })
              }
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
                  {!taiSan.dsCoGiaoDich.includes(loai)
                    ? 'Chưa có giao dịch'
                    : !dsDangGiu.length
                    ? 'Không còn giữ'
                    : cauHinh.donViTheoSanPham
                    ? `${dsDangGiu.length} coin`
                    : formatSoLuong(tongSoLuong, cauHinh)}
                </Text>
              </VStack>

              {dsDangGiu.length > 0 && (
                <VStack className="items-end">
                  <Text className="font-semibold">
                    {formatTien(tong.tongVon, hien, cauHinh.tienTe)}
                  </Text>
                  <Text size="xs" className="text-muted-foreground">
                    {soLanMua} lần tích luỹ
                  </Text>
                </VStack>
              )}
              <Ionicon name="chevron-forward" size={16} color={theme.TEXT_TERNARY} />
            </Pressable>
          );
        })}
      </VStack>
    </VStack>
  );
}
