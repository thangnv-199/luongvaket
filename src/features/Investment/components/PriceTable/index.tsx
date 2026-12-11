import moment from 'moment';
import { ActivityIndicator, Alert } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { DATE_TIME_FORMAT, SCREENS_NAME } from 'src/constants';
import useCauHinh from '../../hooks/useCauHinh';
import useGiaTaiSan from '../../hooks/useGiaTaiSan';
import {
  CAU_HINH_DAU_TU,
  ISanPhamDauTu,
  TLoaiDauTu,
  useGetDanhSachGiaoDich,
  useXoaSanPham,
} from '../../services';
import { formatGia, formatPhanTramLai, mauLaiLo } from '../../utils/common';

/**
 * @component
 * @description Bảng giá hôm nay của 1 loại tài sản (vàng: PNJ đ/chỉ, bạc: Phú Quý đ/lượng): giá tiệm
 * mua vào / bán ra từng sản phẩm, giờ niêm yết, nút làm mới. Tiền số (motGia): giá USDT + % 24h, nút
 * thêm coin, nhấn giữ coin tự thêm (chưa có giao dịch) để bỏ. Lấy giá lỗi => vẫn hiện giá lưu lần
 * trước kèm cảnh báo
 */
export default function PriceTable({ loaiTaiSan }: { loaiTaiSan: TLoaiDauTu }) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const cauHinh = useCauHinh(loaiTaiSan);
  const { data: dsGiaoDich } = useGetDanhSachGiaoDich({ params: loaiTaiSan });
  const { mutate: xoaSanPham } = useXoaSanPham();
  const motGia = !!cauHinh.motGia;
  const coThem = cauHinh.dsSanPham.length > CAU_HINH_DAU_TU[loaiTaiSan].dsSanPham.length;
  const { giaTheoMa, niemYetLuc, kiemTraLuc, dangCapNhat, loiCapNhat, lamMoi } =
    useGiaTaiSan(loaiTaiSan);
  const dsCoGia = cauHinh.dsSanPham.filter(
    (sanPham) => giaTheoMa[sanPham.ma]?.nguon === cauHinh.nguonGia
  );
  const luc = niemYetLuc ?? kiemTraLuc;

  /** Nhấn giữ coin tự thêm: bỏ khỏi danh sách nếu chưa có giao dịch */
  const hoiBoSanPham = (sanPham: ISanPhamDauTu) => {
    const coSan = CAU_HINH_DAU_TU[loaiTaiSan].dsSanPham.some((item) => item.ma === sanPham.ma);
    if (coSan) return;
    if (dsGiaoDich?.some((item) => item.maSanPham === sanPham.ma)) {
      Alert.alert(
        'Không bỏ được',
        `${sanPham.tenNgan} đang có giao dịch. Xoá các giao dịch của ${sanPham.tenNgan} trước.`
      );
      return;
    }
    Alert.alert('Bỏ coin', `Bỏ ${sanPham.ten} (${sanPham.tenNgan}) khỏi danh sách?`, [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Bỏ',
        style: 'destructive',
        onPress: () => xoaSanPham({ loaiTaiSan, ma: sanPham.ma }),
      },
    ]);
  };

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
            {motGia ? 'Coin (USDT)' : `Loại ${cauHinh.tenThuong} (đ/${cauHinh.dsDonVi[0].nhan})`}
          </Text>
          <Text size="xs" className="w-[30%] text-right text-muted-foreground">
            {motGia ? 'Giá' : 'Mua vào'}
          </Text>
          <Text size="xs" className="w-[30%] text-right text-muted-foreground">
            {motGia ? '24h' : 'Bán ra'}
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
              <Pressable
                key={loai.ma}
                disabled={!cauHinh.choThemSanPham}
                onLongPress={() => hoiBoSanPham(loai)}
                className={`flex-row items-center py-2.5 ${index ? 'border-t border-border' : ''}`}
              >
                <Text size="sm" className="flex-1 pr-2" numberOfLines={1}>
                  {loai.tenNgan}
                  {motGia && loai.ten !== loai.tenNgan && (
                    <Text size="xs" className="text-muted-foreground">
                      {' '}
                      {loai.ten}
                    </Text>
                  )}
                </Text>
                <Text size="sm" className="w-[30%] text-right font-medium">
                  {formatGia(gia.giaMuaVao, cauHinh.tienTe)}
                </Text>
                {motGia ? (
                  <Text size="sm" className={`w-[30%] text-right ${mauLaiLo(gia.phanTram24h)}`}>
                    {gia.phanTram24h === null ? '—' : formatPhanTramLai(gia.phanTram24h)}
                  </Text>
                ) : (
                  <Text size="sm" className="w-[30%] text-right text-muted-foreground">
                    {gia.giaBanRa ? formatGia(gia.giaBanRa, cauHinh.tienTe) : '—'}
                  </Text>
                )}
              </Pressable>
            );
          })
        )}
        {cauHinh.choThemSanPham && (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate(SCREENS_NAME.COIN_SEARCH)}
            className="flex-row items-center justify-center gap-1.5 border-t border-border py-3 active:opacity-60"
          >
            <Ionicon name="add-circle-outline" size={18} color={theme.PRIMARY} />
            <Text size="sm" className="font-medium text-primary">
              Thêm coin khác
            </Text>
          </Pressable>
        )}
      </VStack>

      <Text size="xs" className={loiCapNhat ? 'text-point-orange' : 'text-muted-foreground'}>
        {loiCapNhat
          ? `Chưa cập nhật được giá mới${
              luc ? `, đang hiện giá lúc ${moment(luc).format(DATE_TIME_FORMAT)}` : ''
            }. Kiểm tra kết nối mạng rồi thử lại.`
          : `Nguồn ${cauHinh.tenNguonGia}${
              luc
                ? ` · ${motGia ? 'cập nhật' : 'niêm yết'} lúc ${moment(luc).format(
                    DATE_TIME_FORMAT
                  )}`
                : ''
            }. ${
              motGia
                ? 'Giá USD trung bình các sàn, tính 1 USD = 1 USDT.'
                : 'Giá tham khảo, mỗi tiệm có thể khác.'
            }${coThem ? ' Nhấn giữ coin tự thêm để bỏ.' : ''}`}
      </Text>
    </VStack>
  );
}
