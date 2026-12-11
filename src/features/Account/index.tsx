import { ScrollView } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Heading } from 'src/components/ui/heading';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { APP_NAME, SCREENS_NAME } from 'src/constants';
import AccountMenuItem from './components/AccountMenuItem';
import AppLockSetting from './components/AppLockSetting';
import BackupStatusItem from './components/BackupStatusItem';
import CalculationSetting from './components/CalculationSetting';
import PrivacyScreenSetting from './components/PrivacyScreenSetting';
import ProfileHeader from './components/ProfileHeader';
import SalaryVisibilitySetting from './components/SalaryVisibilitySetting';
import usePhienBanMoi from './hooks/usePhienBanMoi';
import ThemeModeSelector from './components/ThemeModeSelector';
import { useGetThongTinCaNhan } from './services';

/**
 * @screen
 * @description Màn hình tài khoản (tab): thông tin cá nhân (SQLite), chọn giao diện sáng/tối, cài
 * đặt bảo mật (khoá app, che nội dung, hiện lương), cài đặt tính toán dùng chung, sao lưu, quản
 * lý dữ liệu, trợ giúp, thông tin ứng dụng, phiên bản app
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function Account() {
  const navigation = useAppNavigation();
  const { data: thongTin } = useGetThongTinCaNhan();
  const { coMoi } = usePhienBanMoi();

  return (
    <SafeAreaViewCustom>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Heading size="2xl" className="mb-6">
          Tài khoản
        </Heading>

        <VStack space="lg">
          <ProfileHeader thongTin={thongTin} />

          <ThemeModeSelector />

          <Text className="font-medium text-muted-foreground">Thông tin</Text>
          <AccountMenuItem
            icon="person-circle-outline"
            label="Thông tin cá nhân"
            onPress={() => navigation.navigate(SCREENS_NAME.PERSONAL_INFO)}
          />

          <Text className="font-medium text-muted-foreground">Bảo mật</Text>
          <AppLockSetting />
          <PrivacyScreenSetting />
          <SalaryVisibilitySetting />

          <Text className="font-medium text-muted-foreground">Tính toán</Text>
          <CalculationSetting />

          <Text className="font-medium text-muted-foreground">Dữ liệu</Text>
          <BackupStatusItem />
          <AccountMenuItem
            icon="server-outline"
            label="Quản lý dữ liệu"
            onPress={() => navigation.navigate(SCREENS_NAME.DATA_MANAGEMENT)}
          />

          <Text className="font-medium text-muted-foreground">Hỗ trợ</Text>
          <AccountMenuItem
            icon="help-circle-outline"
            label="Trợ giúp"
            onPress={() => navigation.navigate(SCREENS_NAME.HELP_CENTER)}
          />
          <AccountMenuItem
            icon="information-circle-outline"
            label="Thông tin ứng dụng"
            coMoi={coMoi}
            onPress={() => navigation.navigate(SCREENS_NAME.APP_INFO)}
          />

          <Text size="xs" className="mt-2 text-center text-muted-foreground">
            {APP_NAME} · Phiên bản {DeviceInfo.getVersion()} ({DeviceInfo.getBuildNumber()})
          </Text>
        </VStack>
      </ScrollView>
    </SafeAreaViewCustom>
  );
}
