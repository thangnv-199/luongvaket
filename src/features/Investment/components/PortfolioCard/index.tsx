import { useAtomValue } from 'jotai';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom } from 'src/features/Work/services';
import useDanhMuc from '../../hooks/useDanhMuc';
import { TLoaiDauTu } from '../../services';
import { formatSoLuong, formatTien } from '../../utils/common';
import AssetCard from '../AssetCard';

/**
 * @component
 * @description Card 1 danh mục ở tab Đầu tư: tổng vốn đang giữ, số lần tích luỹ (số giao dịch mua),
 * tổng số lượng (tiền số: số coin). Không hiện giá / lãi lỗ nên không gọi nguồn giá (layGia = false,
 * chỉ đọc SQLite). Bấm để vào màn danh mục
 */
export default function PortfolioCard({ loaiTaiSan }: { loaiTaiSan: TLoaiDauTu }) {
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);
  const { cauHinh, dsDangGiu, dsGiaoDich, tong, tongSoLuong, soLanMua } = useDanhMuc(
    loaiTaiSan,
    false
  );
  const tienTe = cauHinh.tienTe;
  const lanTichLuy = `${soLanMua} lần tích luỹ`;

  return (
    <AssetCard
      icon={cauHinh.icon}
      title={cauHinh.ten}
      subtitle={
        !dsDangGiu.length
          ? undefined
          : cauHinh.donViTheoSanPham
          ? `${dsDangGiu.length} coin`
          : formatSoLuong(tongSoLuong, cauHinh)
      }
      onPress={() => navigation.navigate(SCREENS_NAME.ASSET_PORTFOLIO, { loaiTaiSan })}
    >
      <VStack className="gap-1">
        {!dsGiaoDich.length ? (
          <Text size="sm" className="text-muted-foreground">
            Ghi lại các lần mua bán {cauHinh.tenThuong} để theo dõi số vốn đã đầu tư
          </Text>
        ) : !dsDangGiu.length ? (
          <Text size="sm" className="text-muted-foreground">
            Không còn giữ {cauHinh.tenThuong} · {lanTichLuy}
          </Text>
        ) : (
          <>
            <Text className="text-2xl font-bold">{formatTien(tong.tongVon, hien, tienTe)}</Text>
            <Text size="sm" className="text-muted-foreground">
              {lanTichLuy}
            </Text>
          </>
        )}
      </VStack>
    </AssetCard>
  );
}
