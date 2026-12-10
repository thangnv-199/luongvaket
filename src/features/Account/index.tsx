import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Box } from 'src/components/ui/box';
import { Heading } from 'src/components/ui/heading';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import BackupStatusItem from './components/BackupStatusItem';
import AccountMenuItem from './components/AccountMenuItem';
import AppLockSetting from './components/AppLockSetting';
import ProfileHeader from './components/ProfileHeader';
import SalaryVisibilitySetting from './components/SalaryVisibilitySetting';
import ThemeModeSelector from './components/ThemeModeSelector';
import { useGetThongTinCaNhan } from './services';
import { Text } from 'src/components/ui/text';
// import { useAppTheme } from 'src/configs/theme';

/**
 * @screen
 * @description Màn hình tài khoản (tab): thông tin cá nhân (SQLite), chọn giao diện sáng/tối
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function Account() {
  const navigation = useAppNavigation();
  const { data: thongTin } = useGetThongTinCaNhan();

  return (
    <SafeAreaViewCustom>
      <Box className="flex-1 p-4">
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

          <Text className="font-medium text-muted-foreground">Cài đặt</Text>
          <AppLockSetting />
          <SalaryVisibilitySetting />

          <Text className="font-medium text-muted-foreground">Dữ liệu</Text>
          <BackupStatusItem />
        </VStack>
      </Box>
    </SafeAreaViewCustom>
  );
}
