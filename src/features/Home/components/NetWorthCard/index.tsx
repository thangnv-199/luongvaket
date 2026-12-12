import { useAtomValue } from 'jotai';
import { View } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { CAU_HINH_DAU_TU, ELOAI_TAI_SAN, TLoaiDauTu } from 'src/features/Investment/services';
import {
  formatLaiLo,
  formatPhanTramLai,
  formatSoThapPhan,
  formatTien,
  mauLaiLo,
} from 'src/features/Investment/utils/common';
import { hienLuongAtom } from 'src/features/Work/services';
import type { ITongTaiSan } from '../../utils/home';

/** Màu từng danh mục ở thanh phân bổ (key bảng màu, có ở cả sáng/tối) */
const MAU_DANH_MUC: Record<TLoaiDauTu, 'PRIMARY' | 'GRAY_3' | 'INFO'> = {
  [ELOAI_TAI_SAN.VANG]: 'PRIMARY',
  [ELOAI_TAI_SAN.BAC]: 'GRAY_3',
  [ELOAI_TAI_SAN.TIEN_SO]: 'INFO',
};

/**
 * @component
 * @description Thẻ "Tổng tài sản đầu tư" ở Trang chủ: tổng giá trị vàng + bạc + tiền số quy ra đồng
 * (theo giá mua vào), lãi/lỗ tạm tính, biến động 24h, thanh phân bổ + từng danh mục (chạm => màn
 * danh mục). Tiền số chưa có tỷ giá USDT => ghi chú, không cộng vào tổng
 */
export default function NetWorthCard({ tong }: { tong: ITongTaiSan }) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);

  return (
    <VStack className="gap-3 rounded-2xl bg-secondary p-4">
      <HStack className="items-center justify-between">
        <Text size="sm" className="font-medium text-muted-foreground">
          Tổng tài sản đầu tư
        </Text>
        <Text size="xs" className="text-muted-foreground">
          theo giá mua vào
        </Text>
      </HStack>

      <VStack className="gap-1">
        <Text className="text-3xl font-bold">{formatTien(tong.giaTri, hien)}</Text>
        {tong.tongVon > 0 && (
          <HStack className="flex-wrap items-baseline gap-x-2">
            <Text size="sm" className={`font-semibold ${mauLaiLo(tong.laiTamTinh)}`}>
              {formatLaiLo(tong.laiTamTinh, hien)} ({formatPhanTramLai(tong.phanTram)})
            </Text>
            <Text size="sm" className="text-muted-foreground">
              lãi/lỗ tạm tính
            </Text>
          </HStack>
        )}
        {tong.bienDong24h !== null && Math.round(tong.bienDong24h) !== 0 && (
          <HStack className="flex-wrap items-baseline gap-x-2">
            <Text size="sm" className={`font-medium ${mauLaiLo(tong.bienDong24h)}`}>
              {formatLaiLo(tong.bienDong24h, hien)}
              {tong.phanTram24h !== null ? ` (${formatPhanTramLai(tong.phanTram24h)})` : ''}
            </Text>
            <Text size="sm" className="text-muted-foreground">
              24 giờ qua
            </Text>
          </HStack>
        )}
        {Math.round(tong.laiDaChot) !== 0 && (
          <Text size="xs" className="text-muted-foreground">
            Đã chốt{' '}
            <Text size="xs" className={mauLaiLo(tong.laiDaChot)}>
              {formatLaiLo(tong.laiDaChot, hien)}
            </Text>{' '}
            từ các lần bán
          </Text>
        )}
      </VStack>

      {tong.phanBo.length > 0 && (
        <VStack className="gap-2">
          <HStack className="h-2.5 gap-0.5 overflow-hidden rounded-full">
            {tong.phanBo.map((item) => (
              <View
                key={item.loai}
                style={{ flex: item.giaTri, backgroundColor: theme[MAU_DANH_MUC[item.loai]] }}
              />
            ))}
          </HStack>
          <VStack>
            {tong.phanBo.map((item) => (
              <Pressable
                key={item.loai}
                accessibilityRole="button"
                accessibilityLabel={CAU_HINH_DAU_TU[item.loai].ten}
                onPress={() =>
                  navigation.navigate(SCREENS_NAME.ASSET_PORTFOLIO, { loaiTaiSan: item.loai })
                }
                className="flex-row items-center gap-2 py-1.5 active:opacity-60"
              >
                <Box
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: theme[MAU_DANH_MUC[item.loai]] }}
                />
                <Text size="sm" className="flex-1">
                  {CAU_HINH_DAU_TU[item.loai].ten}{' '}
                  <Text size="sm" className="text-muted-foreground">
                    {formatSoThapPhan(item.phanTram, 1)}%
                  </Text>
                </Text>
                <Text size="sm" className="font-medium">
                  {formatTien(item.giaTri, hien)}
                </Text>
                <Ionicon name="chevron-forward" size={16} color={theme.TEXT_TERNARY} />
              </Pressable>
            ))}
          </VStack>
        </VStack>
      )}

      {tong.dsThieuTyGia.length > 0 && (
        <Text size="xs" className="text-muted-foreground">
          {tong.dsThieuTyGia.map((loai) => CAU_HINH_DAU_TU[loai].ten).join(', ')} chưa có tỷ giá
          USDT nên chưa cộng vào tổng. Kéo xuống để lấy giá
        </Text>
      )}
    </VStack>
  );
}
