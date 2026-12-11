import moment from 'moment';
import { ActivityIndicator } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { DATE_TIME_FORMAT } from 'src/constants';
import useCauHinh from '../../hooks/useCauHinh';
import useGiaTaiSan from '../../hooks/useGiaTaiSan';
import { TLoaiDauTu } from '../../services';
import { formatGia } from '../../utils/common';

/**
 * @component
 * @description Bảng giá hôm nay của 1 loại tài sản (vàng: PNJ đ/chỉ, bạc: Phú Quý đ/lượng): giá tiệm
 * mua vào / bán ra từng sản phẩm, giờ niêm yết, nút làm mới. Lấy giá lỗi => vẫn hiện giá lưu lần trước
 * kèm cảnh báo. Tiền số dùng bảng thị trường CoinMarketList
 */
export default function PriceTable({ loaiTaiSan }: { loaiTaiSan: TLoaiDauTu }) {
  const theme = useAppTheme();
  const cauHinh = useCauHinh(loaiTaiSan);
  const { giaTheoMa, niemYetLuc, kiemTraLuc, dangCapNhat, loiCapNhat, lamMoi } =
    useGiaTaiSan(loaiTaiSan);
  const dsCoGia = cauHinh.dsSanPham.filter(
    (sanPham) => giaTheoMa[sanPham.ma]?.nguon === cauHinh.nguonGia
  );
  const luc = niemYetLuc ?? kiemTraLuc;

  return (
    <VStack space="sm">
      <HStack className="items-center justify-between">
        <Text className="font-semibold">Giá {cauHinh.tenThuong} hôm nay</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Cập nhật giá ${cauHinh.tenThuong}`}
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

      <VStack className="rounded-2xl bg-secondary px-4 py-2">
        <HStack className="border-b border-border py-2">
          <Text size="xs" className="flex-1 text-muted-foreground">
            Loại {cauHinh.tenThuong} (đ/{cauHinh.dsDonVi[0].nhan})
          </Text>
          <Text size="xs" className="w-[30%] text-right text-muted-foreground">
            Mua vào
          </Text>
          <Text size="xs" className="w-[30%] text-right text-muted-foreground">
            Bán ra
          </Text>
        </HStack>
        {!dsCoGia.length ? (
          <Text size="sm" className="py-3 text-muted-foreground">
            {dangCapNhat ? 'Đang lấy giá…' : 'Chưa có giá. Kéo xuống hoặc bấm làm mới để lấy giá.'}
          </Text>
        ) : (
          dsCoGia.map((loai, index) => {
            const gia = giaTheoMa[loai.ma]!;
            return (
              <HStack
                key={loai.ma}
                className={`items-center py-2.5 ${index ? 'border-t border-border' : ''}`}
              >
                <Text size="sm" className="flex-1 pr-2" numberOfLines={1}>
                  {loai.tenNgan}
                </Text>
                <Text size="sm" className="w-[30%] text-right font-medium">
                  {formatGia(gia.giaMuaVao, cauHinh.tienTe)}
                </Text>
                <Text size="sm" className="w-[30%] text-right text-muted-foreground">
                  {gia.giaBanRa ? formatGia(gia.giaBanRa, cauHinh.tienTe) : '—'}
                </Text>
              </HStack>
            );
          })
        )}
      </VStack>

      <Text size="xs" className={loiCapNhat ? 'text-point-orange' : 'text-muted-foreground'}>
        {loiCapNhat
          ? `Chưa cập nhật được giá mới${
              luc ? `, đang hiện giá lúc ${moment(luc).format(DATE_TIME_FORMAT)}` : ''
            }. Kiểm tra kết nối mạng rồi thử lại.`
          : `Nguồn ${cauHinh.tenNguonGia}${
              luc ? ` · niêm yết lúc ${moment(luc).format(DATE_TIME_FORMAT)}` : ''
            }. Giá tham khảo, mỗi tiệm có thể khác.`}
      </Text>
    </VStack>
  );
}
