import { useAtomValue } from 'jotai';
import { Fragment } from 'react';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { hienLuongAtom } from 'src/features/Work/services';
import { ETIEN_TE } from '../../services/Investment.enum';
import {
  formatLaiLo,
  formatPhanTramLai,
  formatTien,
  ITongDanhMuc,
  mauLaiLo,
} from '../../utils/common';

export interface ITongTheoTienTe {
  tienTe: ETIEN_TE;
  /** Tên các danh mục gộp vào khối này (vd. "Vàng, bạc") */
  nhan: string;
  tong: ITongDanhMuc;
}

/**
 * @component
 * @description Thẻ tổng tài sản đầu tư ở tab Đầu tư: mỗi tiền tệ 1 khối riêng (đồng: vàng + bạc,
 * USDT: tiền số), không quy đổi gộp chung. Mỗi khối: giá trị, lãi/lỗ tạm tính, vốn, đã chốt
 */
export default function TotalAssetsCard({ dsTong }: { dsTong: ITongTheoTienTe[] }) {
  const hien = useAtomValue(hienLuongAtom);
  const nhieuKhoi = dsTong.length > 1;

  return (
    <VStack className="gap-3 rounded-2xl bg-primary/10 p-4">
      <Text size="sm" className="text-muted-foreground">
        Tổng tài sản đầu tư
      </Text>
      {dsTong.map(({ tienTe, nhan, tong }, index) => (
        <Fragment key={tienTe}>
          {index > 0 && <Divider className="bg-primary/20" />}
          <VStack className="gap-1">
            {nhieuKhoi && (
              <Text size="xs" className="font-medium uppercase text-muted-foreground">
                {nhan}
              </Text>
            )}
            <Text className={`${nhieuKhoi ? 'text-2xl' : 'text-3xl'} font-bold`}>
              {formatTien(tong.giaTri, hien, tienTe)}
            </Text>
            <HStack className="flex-wrap items-baseline gap-x-2">
              <Text size="sm" className={`font-semibold ${mauLaiLo(tong.laiTamTinh)}`}>
                {formatLaiLo(tong.laiTamTinh, hien, tienTe)} ({formatPhanTramLai(tong.phanTram)})
              </Text>
              <Text size="sm" className="text-muted-foreground">
                lãi/lỗ tạm tính
              </Text>
            </HStack>
            <Text size="sm" className="text-muted-foreground">
              Vốn: {formatTien(tong.tongVon, hien, tienTe)}
              {Math.round(tong.laiDaChot * 100) !== 0 && (
                <>
                  {' · '}đã chốt{' '}
                  <Text size="sm" className={mauLaiLo(tong.laiDaChot)}>
                    {formatLaiLo(tong.laiDaChot, hien, tienTe)}
                  </Text>
                </>
              )}
            </Text>
            {tong.thieuGia && (
              <Text size="xs" className="text-point-orange">
                Có sản phẩm chưa có giá, đang tạm tính bằng giá vốn
              </Text>
            )}
          </VStack>
        </Fragment>
      ))}
    </VStack>
  );
}
