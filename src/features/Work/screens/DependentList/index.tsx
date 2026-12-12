import { useMemo } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EmptyData from 'src/components/EmptyData';
import { Ionicon } from 'src/components/Icons';
import LoadingScreen from 'src/components/LoadingScreen';
import { Box } from 'src/components/ui/box';
import { Fab, FabIcon } from 'src/components/ui/fab';
import { HStack } from 'src/components/ui/hstack';
import { AddIcon } from 'src/components/ui/icon';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import useNguoiPhuThuoc from '../../hooks/useNguoiPhuThuoc';
import { INguoiPhuThuoc, QUAN_HE_PHU_THUOC_LABEL } from '../../services';
import { formatSoTien, isoSangThangHienThi, thangHienTaiIso } from '../../utils';
import { ITrangThaiPhuThuoc, mucGiamTruMoiNguoi, trangThaiPhuThuoc } from '../../utils/dependent';

const NHAN_TRANG_THAI: Record<ITrangThaiPhuThuoc, string> = {
  dangGiamTru: 'Đang giảm trừ',
  chuaBatDau: 'Chưa bắt đầu',
  daKetThuc: 'Đã kết thúc',
};

/** 1 người phụ thuộc: tên, quan hệ, MST, khoảng giảm trừ, trạng thái tháng này */
const DependentItem = ({
  item,
  trangThai,
  onPress,
}: {
  item: INguoiPhuThuoc;
  trangThai: ITrangThaiPhuThuoc;
  onPress: () => void;
}) => {
  const theme = useAppTheme();
  const thongTin = [
    QUAN_HE_PHU_THUOC_LABEL[item.quanHe],
    item.maSoThue ? `MST ${item.maSoThue}` : 'Chưa có MST',
  ].join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`rounded-xl bg-secondary px-4 py-3 active:opacity-70 ${
        trangThai === 'daKetThuc' ? 'opacity-60' : ''
      }`}
    >
      <HStack className="items-center gap-3">
        <VStack className="flex-1 gap-0.5">
          <HStack className="items-center gap-2">
            <Text className="shrink font-medium" numberOfLines={1}>
              {item.hoTen}
            </Text>
            <Text
              size="xs"
              className={`rounded-full px-2 py-0.5 ${
                trangThai === 'dangGiamTru'
                  ? 'bg-primary/10 text-primary'
                  : 'bg-background text-muted-foreground'
              }`}
            >
              {NHAN_TRANG_THAI[trangThai]}
            </Text>
          </HStack>
          <Text size="sm" className="text-muted-foreground">
            {thongTin}
          </Text>
          <Text size="sm" className="text-muted-foreground">
            {isoSangThangHienThi(item.tuThang)} –{' '}
            {item.denThang ? isoSangThangHienThi(item.denThang) : 'Hiện tại'}
          </Text>
        </VStack>
        <Ionicon name="chevron-forward" size={20} color={theme.TEXT_TERNARY} />
      </HStack>
    </Pressable>
  );
};

/**
 * @screen
 * @description Danh sách người phụ thuộc giảm trừ gia cảnh (SQLite): tóm tắt số người + mức giảm
 * trừ tháng này, chia nhóm còn giảm trừ / đã kết thúc. Số người phụ thuộc của từng tháng tính từ
 * khoảng tháng bắt đầu – kết thúc của mỗi người (máy tính lương, kiểm tra BHXH)
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function DependentList() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { ds, soNguoiThangNay, isLoading } = useNguoiPhuThuoc();

  const thangNay = thangHienTaiIso();
  const { dsConHieuLuc, dsDaKetThuc } = useMemo(() => {
    const coTrangThai = ds.map((item) => ({ item, trangThai: trangThaiPhuThuoc(item, thangNay) }));
    return {
      dsConHieuLuc: coTrangThai.filter((item) => item.trangThai !== 'daKetThuc'),
      dsDaKetThuc: coTrangThai.filter((item) => item.trangThai === 'daKetThuc'),
    };
  }, [ds, thangNay]);

  const moiNguoi = mucGiamTruMoiNguoi(thangNay);
  const moForm = (nguoiPhuThuocId?: number) =>
    navigation.navigate(SCREENS_NAME.DEPENDENT_FORM, { nguoiPhuThuocId });

  if (isLoading) return <LoadingScreen />;

  return (
    <Box className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 16, paddingBottom: insets.bottom + 96 }}
        showsVerticalScrollIndicator={false}
      >
        <VStack space="lg" className="flex-1">
          <VStack className="gap-1 rounded-2xl bg-primary/10 p-4">
            <HStack className="items-center gap-2">
              <Ionicon name="people-outline" size={20} color={theme.PRIMARY} />
              <Text className="font-semibold">
                Tháng {isoSangThangHienThi(thangNay)}: {soNguoiThangNay} người phụ thuộc
              </Text>
            </HStack>
            <Text size="sm" className="text-muted-foreground">
              Giảm trừ {formatSoTien(moiNguoi, true)}/người/tháng
              {soNguoiThangNay > 0
                ? ` · tổng ${formatSoTien(moiNguoi * soNguoiThangNay, true)}/tháng`
                : ''}
            </Text>
            <Text size="xs" className="mt-1 text-muted-foreground">
              Mỗi người chỉ được tính giảm trừ từ tháng bắt đầu đến tháng kết thúc (VD: con sinh
              tháng 6 thì tính từ tháng 6), nên số người phụ thuộc của từng tháng được tính chính
              xác hơn.
            </Text>
          </VStack>

          {!ds.length ? (
            <EmptyData message="Chưa có người phụ thuộc nào" />
          ) : (
            <>
              {!!dsConHieuLuc.length && (
                <VStack space="sm">
                  <Text className="font-medium text-muted-foreground">Còn hiệu lực</Text>
                  {dsConHieuLuc.map(({ item, trangThai }) => (
                    <DependentItem
                      key={item.id}
                      item={item}
                      trangThai={trangThai}
                      onPress={() => moForm(item.id)}
                    />
                  ))}
                </VStack>
              )}
              {!!dsDaKetThuc.length && (
                <VStack space="sm">
                  <Text className="font-medium text-muted-foreground">Đã kết thúc</Text>
                  {dsDaKetThuc.map(({ item, trangThai }) => (
                    <DependentItem
                      key={item.id}
                      item={item}
                      trangThai={trangThai}
                      onPress={() => moForm(item.id)}
                    />
                  ))}
                </VStack>
              )}
            </>
          )}
        </VStack>
      </ScrollView>

      <Fab
        size="lg"
        placement="bottom right"
        className="h-14 w-14 p-0"
        style={{ marginBottom: insets.bottom }}
        accessibilityLabel="Thêm người phụ thuộc"
        onPress={() => moForm()}
      >
        <FabIcon as={AddIcon} />
      </Fab>
    </Box>
  );
}
