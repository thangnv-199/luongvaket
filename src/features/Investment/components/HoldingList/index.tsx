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

interface IHoldingListProps {
  cauHinh: ICauHinhDauTu;
  /** Sản phẩm đang giữ (số lượng > 0) */
  dsDangGiu: INamGiuDinhGia[];
  /** Mọi sản phẩm từng giao dịch: lấy phần đã bán hết có lãi/lỗ đã chốt */
  dsNamGiu: INamGiuDinhGia[];
}

/** Khung 1 dòng. Tiền số: chạm => màn chi tiết coin, kèm mũi tên bên phải */
const KhungDong = ({
  cauHinh,
  maSanPham,
  children,
}: {
  cauHinh: ICauHinhDauTu;
  maSanPham: string;
  children: ReactNode;
}) => {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const className = 'flex-row items-start gap-3 rounded-xl bg-secondary p-3';
  if (cauHinh.loaiTaiSan !== ELOAI_TAI_SAN.TIEN_SO) {
    return <HStack className={className}>{children}</HStack>;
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
      className={`${className} active:opacity-60`}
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
 * @description Tab Tài sản của màn danh mục: mỗi sản phẩm đang giữ 1 dòng (tên · số lượng, vốn bình
 * quân, giá mua vào / giá hiện tại, mức hoà vốn khi lỗ; bên phải giá trị + lãi/lỗ tạm tính), xếp theo
 * giá trị giảm dần. Cuối danh sách: sản phẩm đã bán hết kèm lãi/lỗ đã chốt. Tiền số: chạm 1 dòng =>
 * màn chi tiết coin (CoinDetail)
 */
export default function HoldingList({ cauHinh, dsDangGiu, dsNamGiu }: IHoldingListProps) {
  const hien = useAtomValue(hienLuongAtom);
  const tienTe = cauHinh.tienTe;
  const nhanGia = cauHinh.motGia ? 'Giá hiện tại' : 'Giá mua vào';
  const daBanHet = dsNamGiu.filter((item) => !item.soLuong && Math.round(item.laiDaChot * 100));
  // useDanhMuc đã xếp theo giá trị giảm dần
  const dsSapXep = dsDangGiu;

  return (
    <VStack space="lg">
      {!dsSapXep.length ? (
        <Text size="sm" className="py-6 text-center text-muted-foreground">
          Chưa giữ {cauHinh.tenThuong} nào. Bấm + để thêm lần mua.
        </Text>
      ) : (
        <VStack space="sm">
          {dsSapXep.map((item) => (
            <KhungDong key={item.maSanPham} cauHinh={cauHinh} maSanPham={item.maSanPham}>
              <VStack className="flex-1 gap-0.5">
                <Text size="sm">
                  <Text size="sm" className="font-semibold">
                    {tenSanPham(cauHinh, item.maSanPham)}
                  </Text>{' '}
                  · {formatSoLuong(item.soLuong, cauHinh, item.maSanPham)}
                </Text>
                <Text size="xs" className="text-muted-foreground">
                  Vốn bình quân {formatDonGia(item.giaVonBinhQuan, cauHinh, item.maSanPham, hien)}
                </Text>
                <Text size="xs" className="text-muted-foreground">
                  {nhanGia}{' '}
                  {item.gia ? formatDonGia(item.gia.giaMuaVao, cauHinh, item.maSanPham) : 'chưa có'}
                </Text>
                {item.laiTamTinh !== null && item.laiTamTinh < 0 && (
                  <Text size="xs" className="text-muted-foreground">
                    Hoà vốn khi {nhanGia.toLowerCase()} đạt{' '}
                    {formatDonGia(item.giaVonBinhQuan, cauHinh, item.maSanPham, hien)}
                  </Text>
                )}
              </VStack>
              <VStack className="items-end gap-0.5">
                <Text size="sm" className="font-semibold">
                  {item.giaTri === null ? 'Chưa có giá' : formatTien(item.giaTri, hien, tienTe)}
                </Text>
                {item.laiTamTinh !== null && (
                  <Text size="xs" className={`font-medium ${mauLaiLo(item.laiTamTinh)}`}>
                    {formatLaiLo(item.laiTamTinh, hien, tienTe)} (
                    {formatPhanTramLai(item.phanTram ?? 0)})
                  </Text>
                )}
              </VStack>
            </KhungDong>
          ))}
        </VStack>
      )}

      {!!daBanHet.length && (
        <VStack space="xs">
          <Text size="sm" className="font-semibold">
            Đã bán hết
          </Text>
          {daBanHet.map((item) => (
            <HStack key={item.maSanPham} className="items-center justify-between gap-3">
              <Text size="sm" className="flex-1 text-muted-foreground">
                {tenSanPham(cauHinh, item.maSanPham)}
              </Text>
              <Text size="sm" className={`font-medium ${mauLaiLo(item.laiDaChot)}`}>
                {formatLaiLo(item.laiDaChot, hien, tienTe)}
              </Text>
            </HStack>
          ))}
        </VStack>
      )}
    </VStack>
  );
}
