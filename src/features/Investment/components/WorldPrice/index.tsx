import moment from 'moment';
import { ReactNode } from 'react';
import { ActivityIndicator } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { DATE_TIME_FORMAT } from 'src/constants';
import useGiaTheGioi from '../../hooks/useGiaTheGioi';
import { CAU_HINH_DAU_TU, tenSanPham, TLoaiDauTu } from '../../services';
import { formatGia, formatSoThapPhan, formatUsd } from '../../utils/common';

const Dong = ({ nhan, children, dam }: { nhan: string; children: ReactNode; dam?: boolean }) => (
  <HStack className="items-center justify-between gap-3 py-2.5">
    <Text size="sm" className="text-muted-foreground">
      {nhan}
    </Text>
    <Text size="sm" className={dam ? 'font-semibold' : 'font-medium'}>
      {children}
    </Text>
  </HStack>
);

/**
 * @component
 * @description Giá thế giới của 1 loại tài sản: XAU/XAG theo USD (gold-api.com), tỷ giá USD bán ra
 * Vietcombank, giá quy đổi theo đơn vị gốc và chênh lệch với giá bán ra của sản phẩm so sánh (SJC
 * miếng, bạc Phú Quý 999). Chỉ để tham khảo, không dùng định giá danh mục. Lấy giá lỗi => hiện giá
 * lưu lần trước kèm cảnh báo
 */
export default function WorldPrice({ loaiTaiSan }: { loaiTaiSan: TLoaiDauTu }) {
  const theme = useAppTheme();
  const cauHinh = CAU_HINH_DAU_TU[loaiTaiSan];
  const donVi = cauHinh.dsDonVi[0].nhan;
  const {
    kimLoai,
    tyGiaQuyDoi,
    quyDoi,
    chenhLech,
    phanTramChenh,
    capNhatLuc,
    dangCapNhat,
    loiCapNhat,
    lamMoi,
  } = useGiaTheGioi(loaiTaiSan);
  const coDuLieu = !!kimLoai || !!tyGiaQuyDoi;

  if (!cauHinh.maTheGioi) return null;

  return (
    <VStack space="sm">
      <HStack className="items-center justify-between">
        <Text className="font-semibold">Giá {cauHinh.tenThuong} thế giới</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Cập nhật giá ${cauHinh.tenThuong} thế giới`}
          hitSlop={8}
          disabled={dangCapNhat}
          onPress={() => lamMoi()}
          className="p-1 active:opacity-60"
        >
          {dangCapNhat ? (
            <ActivityIndicator size="small" color={theme.PRIMARY} />
          ) : (
            <Ionicon name="refresh" size={20} color={theme.PRIMARY} />
          )}
        </Pressable>
      </HStack>

      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {!coDuLieu ? (
          <Text size="sm" className="py-3 text-muted-foreground">
            {dangCapNhat ? 'Đang lấy giá…' : 'Chưa có giá. Kéo xuống hoặc bấm làm mới để lấy giá.'}
          </Text>
        ) : (
          <>
            <Dong nhan={cauHinh.tenTheGioi ?? ''}>
              {kimLoai ? `${formatUsd(kimLoai.giaMuaVao)} USD/oz` : '—'}
            </Dong>
            <Dong nhan="Tỷ giá USD (Vietcombank bán)">
              {tyGiaQuyDoi ? `${formatGia(tyGiaQuyDoi)}đ` : '—'}
            </Dong>
            <Dong nhan="Quy đổi" dam>
              {quyDoi ? `${formatGia(quyDoi)}đ/${donVi}` : '—'}
            </Dong>
            {chenhLech !== null && (
              <HStack className="items-center justify-between gap-3 border-t border-border py-2.5">
                <Text size="sm" className="flex-1 text-muted-foreground">
                  {tenSanPham(cauHinh, cauHinh.maSoSanh)} bán ra{' '}
                  {chenhLech >= 0 ? 'cao hơn' : 'thấp hơn'} thế giới
                </Text>
                <Text size="sm" className="font-semibold text-primary">
                  {formatGia(Math.abs(chenhLech))}đ/{donVi}
                  {phanTramChenh !== null
                    ? ` (${formatSoThapPhan(Math.abs(phanTramChenh), 1)}%)`
                    : ''}
                </Text>
              </HStack>
            )}
          </>
        )}
      </VStack>

      <Text size="xs" className={loiCapNhat ? 'text-point-orange' : 'text-muted-foreground'}>
        {loiCapNhat
          ? `Chưa cập nhật được giá thế giới${
              capNhatLuc ? `, đang hiện giá lúc ${moment(capNhatLuc).format(DATE_TIME_FORMAT)}` : ''
            }.`
          : `Nguồn gold-api.com, tỷ giá Vietcombank${
              capNhatLuc ? ` · cập nhật lúc ${moment(capNhatLuc).format(DATE_TIME_FORMAT)}` : ''
            }. Quy đổi 1 oz = 31,1035 g, chưa gồm thuế, phí.`}
      </Text>
    </VStack>
  );
}
