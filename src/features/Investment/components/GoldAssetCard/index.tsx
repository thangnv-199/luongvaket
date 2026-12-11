import { useAtomValue } from 'jotai';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import { hienLuongAtom } from 'src/features/Work/services';
import useDanhMucVang from '../../hooks/useDanhMucVang';
import { ELOAI_VANG } from '../../services';
import {
  formatGia,
  formatLaiLo,
  formatPhanTramLai,
  formatSoChi,
  formatTien,
  lamTronSoLuong,
  mauLaiLo,
} from '../../utils/gold';
import AssetCard from '../AssetCard';

/**
 * @component
 * @description Card danh mục vàng ở tab Đầu tư: giá trị đang giữ, lãi/lỗ tạm tính, số chỉ, giá
 * SJC hôm nay. Bấm để vào màn Vàng (chi tiết, bảng giá, lịch sử giao dịch)
 */
export default function GoldAssetCard() {
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);
  const { dsDangGiu, dsGiaoDich, tong, giaTheoMa } = useDanhMucVang();
  const tongChi = lamTronSoLuong(dsDangGiu.reduce((sum, item) => sum + item.soLuong, 0));
  const giaSjc = giaTheoMa[ELOAI_VANG.MIENG_SJC];

  return (
    <AssetCard
      icon="gold"
      title="Vàng"
      subtitle={dsDangGiu.length ? formatSoChi(tongChi) : undefined}
      onPress={() => navigation.navigate(SCREENS_NAME.GOLD_PORTFOLIO)}
    >
      <VStack className="gap-1">
        {!dsGiaoDich.length ? (
          <Text size="sm" className="text-muted-foreground">
            Ghi lại các lần mua bán vàng để theo dõi lãi/lỗ theo giá hôm nay
          </Text>
        ) : !dsDangGiu.length ? (
          <Text size="sm" className="text-muted-foreground">
            Không còn giữ vàng
            {Math.round(tong.laiDaChot) !== 0 && (
              <>
                {' · '}đã chốt{' '}
                <Text size="sm" className={mauLaiLo(tong.laiDaChot)}>
                  {formatLaiLo(tong.laiDaChot, hien)}
                </Text>
              </>
            )}
          </Text>
        ) : (
          <>
            <Text className="text-2xl font-bold">{formatTien(tong.giaTri, hien)}</Text>
            <HStack className="flex-wrap items-baseline gap-x-2">
              <Text size="sm" className={`font-semibold ${mauLaiLo(tong.laiTamTinh)}`}>
                {formatLaiLo(tong.laiTamTinh, hien)} ({formatPhanTramLai(tong.phanTram)})
              </Text>
              <Text size="sm" className="text-muted-foreground">
                lãi/lỗ tạm tính
              </Text>
            </HStack>
          </>
        )}
        {!!giaSjc && (
          <Text size="xs" className="text-muted-foreground">
            SJC hôm nay: mua {formatGia(giaSjc.giaMuaVao)}
            {giaSjc.giaBanRa ? ` · bán ${formatGia(giaSjc.giaBanRa)}` : ''} đ/chỉ
          </Text>
        )}
      </VStack>
    </AssetCard>
  );
}
