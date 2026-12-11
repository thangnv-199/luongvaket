import { useAtomValue } from 'jotai';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom } from 'src/features/Work/services';
import useDanhMuc from '../../hooks/useDanhMuc';
import { tenSanPham, TLoaiDauTu } from '../../services';
import {
  formatDonGia,
  formatGia,
  formatLaiLo,
  formatPhanTramLai,
  formatSoLuong,
  formatTien,
  kyHieuTien,
  mauLaiLo,
} from '../../utils/common';
import AssetCard from '../AssetCard';

/**
 * @component
 * @description Card 1 danh mục ở tab Đầu tư: giá trị đang giữ, lãi/lỗ tạm tính, tổng số lượng (tiền
 * số: số coin), giá hôm nay của sản phẩm so sánh (SJC miếng, bạc Phú Quý 999, BTC). Bấm để vào màn
 * danh mục
 */
export default function PortfolioCard({ loaiTaiSan }: { loaiTaiSan: TLoaiDauTu }) {
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);
  const { cauHinh, dsDangGiu, dsGiaoDich, tong, tongSoLuong, giaTheoMa } = useDanhMuc(loaiTaiSan);
  const giaSoSanh = giaTheoMa[cauHinh.maSoSanh];
  const tienTe = cauHinh.tienTe;
  const tenSoSanh = tenSanPham(cauHinh, cauHinh.maSoSanh);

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
            Ghi lại các lần mua bán {cauHinh.tenThuong} để theo dõi lãi/lỗ theo giá hôm nay
          </Text>
        ) : !dsDangGiu.length ? (
          <Text size="sm" className="text-muted-foreground">
            Không còn giữ {cauHinh.tenThuong}
            {Math.round(tong.laiDaChot * 100) !== 0 && (
              <>
                {' · '}đã chốt{' '}
                <Text size="sm" className={mauLaiLo(tong.laiDaChot)}>
                  {formatLaiLo(tong.laiDaChot, hien, tienTe)}
                </Text>
              </>
            )}
          </Text>
        ) : (
          <>
            <Text className="text-2xl font-bold">{formatTien(tong.giaTri, hien, tienTe)}</Text>
            <HStack className="flex-wrap items-baseline gap-x-2">
              <Text size="sm" className={`font-semibold ${mauLaiLo(tong.laiTamTinh)}`}>
                {formatLaiLo(tong.laiTamTinh, hien, tienTe)} ({formatPhanTramLai(tong.phanTram)})
              </Text>
              <Text size="sm" className="text-muted-foreground">
                lãi/lỗ tạm tính
              </Text>
            </HStack>
          </>
        )}
        {!!giaSoSanh &&
          (cauHinh.motGia ? (
            <Text size="xs" className="text-muted-foreground">
              {tenSoSanh} hôm nay: {formatDonGia(giaSoSanh.giaMuaVao, cauHinh, cauHinh.maSoSanh)}
              {giaSoSanh.phanTram24h !== null && (
                <Text size="xs" className={mauLaiLo(giaSoSanh.phanTram24h)}>
                  {' '}
                  ({formatPhanTramLai(giaSoSanh.phanTram24h)} 24h)
                </Text>
              )}
            </Text>
          ) : (
            <Text size="xs" className="text-muted-foreground">
              {tenSoSanh} hôm nay: mua {formatGia(giaSoSanh.giaMuaVao, tienTe)}
              {giaSoSanh.giaBanRa ? ` · bán ${formatGia(giaSoSanh.giaBanRa, tienTe)}` : ''}{' '}
              {kyHieuTien(tienTe).trim()}/{cauHinh.dsDonVi[0].nhan}
            </Text>
          ))}
      </VStack>
    </AssetCard>
  );
}
