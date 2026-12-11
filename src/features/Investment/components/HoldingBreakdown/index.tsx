import { useAtomValue } from 'jotai';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { hienLuongAtom } from 'src/features/Work/services';
import { INamGiuDinhGia } from '../../hooks/useDanhMuc';
import { ICauHinhDauTu, tenSanPham } from '../../services';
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

/**
 * @component
 * @description Chi tiết sản phẩm đang giữ, đặt cuối thẻ tổng (PortfolioSummary). 1 sản phẩm: 1 dòng
 * tên · số lượng · vốn bình quân · giá mua vào (+ mức hoà vốn khi lỗ), không lặp lại giá trị / lãi lỗ
 * đã có ở thẻ tổng. Từ 2 sản phẩm: mỗi sản phẩm 1 dòng gọn có giá trị và lãi/lỗ riêng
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
      <VStack className="mt-2 gap-0.5 border-t border-primary/20 pt-3">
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
    );
  }

  return (
    <VStack className="mt-2 border-t border-primary/20">
      {dsDangGiu.map((item) => (
        <HStack key={item.maSanPham} className="items-start gap-3 pt-3">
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
        </HStack>
      ))}
    </VStack>
  );
}
