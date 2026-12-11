import { useAtomValue } from 'jotai';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { hienLuongAtom } from 'src/features/Work/services';
import { IVangNamGiu } from '../../hooks/useDanhMucVang';
import { ELOAI_VANG, LOAI_VANG_THEO_MA } from '../../services';
import {
  formatGia,
  formatLaiLo,
  formatPhanTramLai,
  formatSoChi,
  formatTien,
  mauLaiLo,
} from '../../utils/gold';

const tenLoai = (item: IVangNamGiu) =>
  LOAI_VANG_THEO_MA[item.maSanPham as ELOAI_VANG]?.tenNgan ?? item.maSanPham;

/**
 * @component
 * @description Chi tiết vàng đang giữ, đặt cuối thẻ tổng (PortfolioSummary). 1 loại: 1 dòng tên ·
 * số chỉ · vốn bình quân · giá mua vào (+ mức hoà vốn khi lỗ), không lặp lại giá trị / lãi lỗ đã có ở
 * thẻ tổng. Từ 2 loại: mỗi loại 1 dòng gọn có giá trị và lãi/lỗ riêng
 */
export default function GoldHoldingBreakdown({ dsDangGiu }: { dsDangGiu: IVangNamGiu[] }) {
  const hien = useAtomValue(hienLuongAtom);
  if (!dsDangGiu.length) return null;

  const giaVon = (item: IVangNamGiu) =>
    `Vốn bình quân ${hien ? formatGia(item.giaVonBinhQuan) : '••••••'}đ/chỉ`;

  if (dsDangGiu.length === 1) {
    const item = dsDangGiu[0];
    return (
      <VStack className="mt-2 gap-0.5 border-t border-primary/20 pt-3">
        <Text size="sm">
          <Text size="sm" className="font-semibold">
            {tenLoai(item)}
          </Text>{' '}
          · {formatSoChi(item.soLuong)}
        </Text>
        <Text size="sm" className="text-muted-foreground">
          {giaVon(item)}
          {item.gia ? ` · giá mua vào ${formatGia(item.gia.giaMuaVao)}đ/chỉ` : ''}
        </Text>
        {item.laiTamTinh !== null && item.laiTamTinh < 0 && (
          <Text size="xs" className="text-muted-foreground">
            Hoà vốn khi giá mua vào đạt {hien ? formatGia(item.giaVonBinhQuan) : '••••••'}đ/chỉ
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
              {tenLoai(item)} · {formatSoChi(item.soLuong)}
            </Text>
            <Text size="xs" className="text-muted-foreground">
              {giaVon(item)}
            </Text>
          </VStack>
          <VStack className="items-end">
            <Text size="sm" className="font-medium">
              {item.giaTri === null ? 'Chưa có giá' : formatTien(item.giaTri, hien)}
            </Text>
            {item.laiTamTinh !== null && (
              <Text size="xs" className={`font-medium ${mauLaiLo(item.laiTamTinh)}`}>
                {formatLaiLo(item.laiTamTinh, hien)} ({formatPhanTramLai(item.phanTram ?? 0)})
              </Text>
            )}
          </VStack>
        </HStack>
      ))}
    </VStack>
  );
}
