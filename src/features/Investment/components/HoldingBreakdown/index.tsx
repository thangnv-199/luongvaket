import { useAtomValue } from 'jotai';
import { ReactNode } from 'react';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom } from 'src/features/Work/services';
import { INamGiuDinhGia } from '../../hooks/useDanhMuc';
import { ELOAI_TAI_SAN, ICauHinhDauTu, tenSanPham } from '../../services';
import {
  formatDonGia,
  formatLaiLo,
  formatPhanTramLai,
  formatSoLuong,
  formatTien,
  mauLaiLo,
} from '../../utils/common';

interface IHoldingBreakdownProps {
  cauHinh: ICauHinhDauTu;
  dsDangGiu: INamGiuDinhGia[];
}

/** 1 dòng sản phẩm. Tiền số: chạm => màn chi tiết coin, kèm mũi tên bên phải */
const DongSanPham = ({
  cauHinh,
  maSanPham,
  className,
  children,
}: {
  cauHinh: ICauHinhDauTu;
  maSanPham: string;
  className: string;
  children: ReactNode;
}) => {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  if (cauHinh.loaiTaiSan !== ELOAI_TAI_SAN.TIEN_SO) {
    return <HStack className={`gap-3 ${className}`}>{children}</HStack>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Xem chi tiết coin"
      onPress={() =>
        navigation.navigate(SCREENS_NAME.COIN_DETAIL, {
          maCoin: maSanPham,
          ten: cauHinh.dsSanPham.find((item) => item.ma === maSanPham)?.ten,
          tenNgan: tenSanPham(cauHinh, maSanPham),
        })
      }
      className={`flex-row gap-3 active:opacity-60 ${className}`}
    >
      {children}
      <Ionicon
        name="chevron-forward"
        size={16}
        color={theme.TEXT_TERNARY}
        style={{ alignSelf: 'center' }}
      />
    </Pressable>
  );
};

/**
 * @component
 * @description Chi tiết sản phẩm đang giữ, đặt cuối thẻ tổng (PortfolioSummary). 1 sản phẩm: 1 dòng
 * tên · số lượng · vốn bình quân · giá mua vào (+ mức hoà vốn khi lỗ), không lặp lại giá trị / lãi lỗ
 * đã có ở thẻ tổng. Từ 2 sản phẩm: mỗi sản phẩm 1 dòng gọn có giá trị và lãi/lỗ riêng. Tiền số:
 * chạm 1 dòng => màn chi tiết coin (CoinDetail)
 */
export default function HoldingBreakdown({ cauHinh, dsDangGiu }: IHoldingBreakdownProps) {
  const hien = useAtomValue(hienLuongAtom);
  if (!dsDangGiu.length) return null;

  const tienTe = cauHinh.tienTe;
  const nhanGia = cauHinh.motGia ? 'giá hiện tại' : 'giá mua vào';
  const giaVon = (item: INamGiuDinhGia) =>
    `Vốn bình quân ${formatDonGia(item.giaVonBinhQuan, cauHinh, item.maSanPham, hien)}`;

  if (dsDangGiu.length === 1) {
    const item = dsDangGiu[0];
    return (
      <DongSanPham
        cauHinh={cauHinh}
        maSanPham={item.maSanPham}
        className="mt-2 border-t border-primary/20 pt-3"
      >
        <VStack className="flex-1 gap-0.5">
          <Text size="sm">
            <Text size="sm" className="font-semibold">
              {tenSanPham(cauHinh, item.maSanPham)}
            </Text>{' '}
            · {formatSoLuong(item.soLuong, cauHinh, item.maSanPham)}
          </Text>
          <Text size="sm" className="text-muted-foreground">
            {giaVon(item)}
            {item.gia
              ? ` · ${nhanGia} ${formatDonGia(item.gia.giaMuaVao, cauHinh, item.maSanPham)}`
              : ''}
          </Text>
          {item.laiTamTinh !== null && item.laiTamTinh < 0 && (
            <Text size="xs" className="text-muted-foreground">
              Hoà vốn khi {nhanGia} đạt{' '}
              {formatDonGia(item.giaVonBinhQuan, cauHinh, item.maSanPham, hien)}
            </Text>
          )}
        </VStack>
      </DongSanPham>
    );
  }

  return (
    <VStack className="mt-2 border-t border-primary/20">
      {dsDangGiu.map((item) => (
        <DongSanPham
          key={item.maSanPham}
          cauHinh={cauHinh}
          maSanPham={item.maSanPham}
          className="items-start pt-3"
        >
          <VStack className="flex-1">
            <Text size="sm" className="font-semibold">
              {tenSanPham(cauHinh, item.maSanPham)} ·{' '}
              {formatSoLuong(item.soLuong, cauHinh, item.maSanPham)}
            </Text>
            <Text size="xs" className="text-muted-foreground">
              {giaVon(item)}
            </Text>
          </VStack>
          <VStack className="items-end">
            <Text size="sm" className="font-medium">
              {item.giaTri === null ? 'Chưa có giá' : formatTien(item.giaTri, hien, tienTe)}
            </Text>
            {item.laiTamTinh !== null && (
              <Text size="xs" className={`font-medium ${mauLaiLo(item.laiTamTinh)}`}>
                {formatLaiLo(item.laiTamTinh, hien, tienTe)} (
                {formatPhanTramLai(item.phanTram ?? 0)})
              </Text>
            )}
          </VStack>
        </DongSanPham>
      ))}
    </VStack>
  );
}
