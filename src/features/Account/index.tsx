import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Box } from 'src/components/ui/box';
// TODO: tạm tắt đăng nhập, mở lại khi bật lại login
// import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { Heading } from 'src/components/ui/heading';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import AccountMenuItem from './components/AccountMenuItem';
import ProfileHeader from './components/ProfileHeader';
import ThemeModeSelector from './components/ThemeModeSelector';
import { useGetThongTinCaNhan } from './services';
// import { useAppTheme } from 'src/configs/theme';
// import { useLogout } from 'src/features/Login/services';

/**
 * @screen
 * @description Màn hình tài khoản (tab): thông tin cá nhân (SQLite), chọn giao diện sáng/tối, đăng xuất
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function Account() {
  const navigation = useAppNavigation();
  const { data: thongTin } = useGetThongTinCaNhan();

  // TODO: tạm tắt đăng nhập, mở lại khi bật lại login
  // const theme = useAppTheme();
  // const { mutate: logout, isPending } = useLogout();

  // const handleLogout = () => {
  //   logout(undefined, {
  //     onSettled: () => navigation.reset({ index: 0, routes: [{ name: SCREENS_NAME.LOGIN }] }),
  //   });
  // };

  return (
    <SafeAreaViewCustom>
      <Box className="flex-1 p-4">
        <Heading size="2xl" className="mb-6">
          Tài khoản
        </Heading>

        <VStack space="xl">
          <ProfileHeader thongTin={thongTin} />

          <ThemeModeSelector />

          <AccountMenuItem
            icon="person-circle-outline"
            label="Thông tin cá nhân"
            onPress={() => navigation.navigate(SCREENS_NAME.PERSONAL_INFO)}
          />

          {/* <VStack>
            <Text size="lg" bold>
              {user?.hoTen || 'Chưa có tên'}
            </Text>
            <Text className="text-muted-foreground">{user?.tenDangNhap}</Text>
          </VStack>

          <Divider /> */}

          {/* TODO: tạm tắt đăng nhập, mở lại nút Đăng xuất khi bật lại login */}
          {/* <Button
            variant="outline"
            className="border-destructive"
            isDisabled={isPending}
            onPress={handleLogout}
          >
            {isPending && <ButtonSpinner color={theme.ERROR} />}
            <ButtonText className="text-destructive">Đăng xuất</ButtonText>
          </Button> */}
        </VStack>
      </Box>
    </SafeAreaViewCustom>
  );
}
