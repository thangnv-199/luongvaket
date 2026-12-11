import { Linking, ScrollView, Share } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import LogoSvg from 'src/assets/svgs/logo.svg';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Button, ButtonText } from 'src/components/ui/button';
import { Heading } from 'src/components/ui/heading';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { APP_NAME, SCREENS_NAME } from 'src/constants';
import { chayKhongTuKhoa } from 'src/features/AppLock/services';
import useRefreshQueryOnScreenFocus from 'src/hooks/useRefreshQueryOnScreenFocus';
import AccountMenuItem from '../../components/AccountMenuItem';
import usePhienBanMoi from '../../hooks/usePhienBanMoi';
import { EMAIL_GOP_Y, useGetThongKeDuLieu } from '../../services';
import {
  layThongTinKyThuat,
  moiTruongThuNghiem,
  thongTinKyThuatDangChu,
} from '../../utils/appInfo';

/**
 * @screen
 * @description Thông tin ứng dụng: logo, phiên bản (nhãn môi trường ở bản dev/staging), lối vào Có
 * gì mới (nhãn "Mới" khi chưa xem ghi chú bản đang dùng), Nguồn dữ liệu, Quyền riêng tư, Góp ý qua
 * email (chỉ khi có FEEDBACK_EMAIL), thông tin kỹ thuật có nút chia sẻ. Mở từ tab Tài khoản
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function AppInfo() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useAppNavigation();
  const { coMoi } = usePhienBanMoi();
  const { data: thongKe, refetch } = useGetThongKeDuLieu();
  useRefreshQueryOnScreenFocus(refetch);

  const moiTruong = moiTruongThuNghiem();
  const dsThongTin = layThongTinKyThuat(thongKe?.dungLuongDatabase);

  const onChiaSe = () =>
    chayKhongTuKhoa(() => Share.share({ message: thongTinKyThuatDangChu(dsThongTin) })).catch(
      () => undefined
    );

  const onGopY = async () => {
    const tieuDe = `[${APP_NAME} ${DeviceInfo.getVersion()}] Góp ý`;
    const noiDung = `\n\n\n---\n${thongTinKyThuatDangChu(dsThongTin)}`;
    const url = `mailto:${EMAIL_GOP_Y}?subject=${encodeURIComponent(
      tieuDe
    )}&body=${encodeURIComponent(noiDung)}`;
    try {
      await chayKhongTuKhoa(() => Linking.openURL(url));
    } catch {
      Toast.show({
        type: 'info',
        text1: 'Không mở được ứng dụng email',
        text2: `Hãy gửi góp ý tới ${EMAIL_GOP_Y}`,
      });
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="lg">
        <VStack className="items-center gap-1 py-4">
          <Box className="mb-2 overflow-hidden rounded-3xl">
            <LogoSvg width={88} height={88} />
          </Box>
          <Heading size="xl">{APP_NAME}</Heading>
          <Text size="sm" className="text-muted-foreground">
            Phiên bản {DeviceInfo.getVersion()} ({DeviceInfo.getBuildNumber()})
          </Text>
          {!!moiTruong && (
            <Box
              className="mt-1 rounded-full border px-2.5 py-0.5"
              style={{ borderColor: theme.WARNING }}
            >
              <Text size="xs" className="font-medium" style={{ color: theme.WARNING }}>
                Bản thử nghiệm · {moiTruong}
              </Text>
            </Box>
          )}
          <Text size="sm" className="mt-2 text-center text-muted-foreground">
            Theo dõi lương, bảo hiểm xã hội và tài sản đầu tư cá nhân
          </Text>
        </VStack>

        <VStack space="sm">
          <AccountMenuItem
            icon="sparkles-outline"
            label="Có gì mới"
            moTa="Các thay đổi qua từng phiên bản"
            coMoi={coMoi}
            onPress={() => navigation.navigate(SCREENS_NAME.CHANGELOG)}
          />
          <AccountMenuItem
            icon="library-outline"
            label="Nguồn dữ liệu"
            moTa="Nơi lấy giá và căn cứ tính lương, bảo hiểm, thuế"
            onPress={() => navigation.navigate(SCREENS_NAME.DATA_SOURCES)}
          />
          <AccountMenuItem
            icon="shield-checkmark-outline"
            label="Quyền riêng tư"
            moTa="Dữ liệu của bạn được lưu và dùng thế nào"
            onPress={() => navigation.navigate(SCREENS_NAME.PRIVACY_INFO)}
          />
          {!!EMAIL_GOP_Y && (
            <AccountMenuItem
              icon="mail-outline"
              label="Góp ý & báo lỗi"
              moTa={EMAIL_GOP_Y}
              onPress={onGopY}
            />
          )}
        </VStack>

        <VStack space="sm">
          <Text className="font-semibold text-muted-foreground">Thông tin kỹ thuật</Text>
          <VStack className="rounded-xl bg-secondary px-4 py-2">
            {dsThongTin.map((dong) => (
              <HStack key={dong.nhan} className="items-center justify-between gap-3 py-2">
                <Text size="sm" className="text-muted-foreground">
                  {dong.nhan}
                </Text>
                <Text size="sm" className="flex-1 text-right font-medium" numberOfLines={1}>
                  {dong.giaTri}
                </Text>
              </HStack>
            ))}
          </VStack>
          <Button variant="outline" className="h-11" onPress={onChiaSe}>
            <Ionicon name="share-outline" size={18} color={theme.TEXT_PRIMARY} />
            <ButtonText>Chia sẻ thông tin này</ButtonText>
          </Button>
          <Text size="xs" className="text-center text-muted-foreground">
            Gửi kèm khi báo lỗi để dễ tìm nguyên nhân. Không chứa dữ liệu bạn đã nhập.
          </Text>
        </VStack>
      </VStack>
    </ScrollView>
  );
}
