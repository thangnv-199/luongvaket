import { useAtomValue } from 'jotai';
import { ReactNode } from 'react';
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

interface IPortfolioSummaryProps {
  tieuDe: string;
  tong: ITongDanhMuc;
  /** Tổng số lượng đang giữ, hiện bên phải tiêu đề (vd. "6 chỉ") */
  soLuong?: string;
  /** Dòng nhỏ dưới soLuong (vd. "3 lần tích luỹ") */
  chuThichSoLuong?: string;
  /** Cảnh báo khi có sản phẩm chưa có giá (tong.thieuGia) */
  canhBaoThieuGia?: string;
  /** Cảnh báo luôn hiện (vd. chưa có tỷ giá USDT ở thẻ tổng tài sản), ưu tiên hơn canhBaoThieuGia */
  canhBaoRieng?: string;
  /** Tiền tệ của tong (tiền số: USDT) */
  tienTe?: ETIEN_TE;
  /** Thêm vào cuối thẻ (vd. chi tiết từng loại đang giữ) */
  children?: ReactNode;
}

/**
 * @component
 * @description Thẻ tổng danh mục: giá trị (theo giá mua vào của tiệm), lãi/lỗ tạm tính so với vốn,
 * lãi đã chốt, phần thêm ở cuối (children). Số tiền ẩn/hiện theo nút mắt (chung với lương)
 */
export default function PortfolioSummary({
  tieuDe,
  tong,
  soLuong,
  chuThichSoLuong,
  canhBaoThieuGia = 'Có sản phẩm chưa có giá, đang tạm tính bằng giá vốn',
  tienTe = ETIEN_TE.VND,
  canhBaoRieng,
  children,
}: IPortfolioSummaryProps) {
  const hien = useAtomValue(hienLuongAtom);

  return (
    <VStack className="gap-1 rounded-2xl bg-primary/10 p-4">
      <HStack className="items-start gap-3">
        <Text size="sm" className="flex-1 text-muted-foreground">
          {tieuDe}
        </Text>
        {(!!soLuong || !!chuThichSoLuong) && (
          <VStack className="items-end">
            {!!soLuong && (
              <Text size="sm" className="font-semibold">
                {soLuong}
              </Text>
            )}
            {!!chuThichSoLuong && (
              <Text size="xs" className="text-muted-foreground">
                {chuThichSoLuong}
              </Text>
            )}
          </VStack>
        )}
      </HStack>
      <Text className="text-3xl font-bold">{formatTien(tong.giaTri, hien, tienTe)}</Text>
      <HStack className="flex-wrap items-baseline gap-x-2">
        <Text size="sm" className={`font-semibold ${mauLaiLo(tong.laiTamTinh)}`}>
          {formatLaiLo(tong.laiTamTinh, hien, tienTe)} ({formatPhanTramLai(tong.phanTram)})
        </Text>
        <Text size="sm" className="text-muted-foreground">
          lãi/lỗ tạm tính
        </Text>
      </HStack>
      <Text size="sm" className="text-muted-foreground">
        Tổng số vốn: {formatTien(tong.tongVon, hien, tienTe)}
        {Math.round(tong.laiDaChot * 100) !== 0 && (
          <>
            {' · '}đã chốt{' '}
            <Text size="sm" className={mauLaiLo(tong.laiDaChot)}>
              {formatLaiLo(tong.laiDaChot, hien, tienTe)}
            </Text>
          </>
        )}
      </Text>
      {(tong.thieuGia || !!canhBaoRieng) && (
        <Text size="xs" className="mt-1 text-point-orange">
          {canhBaoRieng ?? canhBaoThieuGia}
        </Text>
      )}
      {children}
    </VStack>
  );
}
