import moment from 'moment';
import { ActivityIndicator } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { DATE_TIME_FORMAT } from 'src/constants';
import useGiaVang from '../../hooks/useGiaVang';
import { DS_LOAI_VANG, ENGUON_GIA } from '../../services';
import { formatGia } from '../../utils/gold';

/**
 * @component
 * @description Bảng giá vàng hôm nay (PNJ, đồng/chỉ): giá tiệm mua vào / bán ra từng loại vàng,
 * giờ niêm yết, nút làm mới. Lấy giá lỗi => vẫn hiện giá lưu lần trước kèm cảnh báo
 */
export default function GoldPriceTable() {
  const theme = useAppTheme();
  const { giaTheoMa, niemYetLuc, kiemTraLuc, dangCapNhat, loiCapNhat, lamMoi } = useGiaVang();
  const dsCoGia = DS_LOAI_VANG.filter((loai) => giaTheoMa[loai.ma]?.nguon === ENGUON_GIA.PNJ);
  const luc = niemYetLuc ?? kiemTraLuc;

  return (
    <VStack space="sm">
      <HStack className="items-center justify-between">
        <Text className="font-semibold">Giá vàng hôm nay</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cập nhật giá vàng"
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
            Loại vàng (đ/chỉ)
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
                  {formatGia(gia.giaMuaVao)}
                </Text>
                <Text size="sm" className="w-[30%] text-right text-muted-foreground">
                  {gia.giaBanRa ? formatGia(gia.giaBanRa) : '—'}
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
          : `Nguồn PNJ (TP.HCM)${
              luc ? ` · niêm yết lúc ${moment(luc).format(DATE_TIME_FORMAT)}` : ''
            }. Giá tham khảo, mỗi tiệm có thể khác.`}
      </Text>
    </VStack>
  );
}
