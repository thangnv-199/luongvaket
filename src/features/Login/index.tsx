import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import FormInput from 'src/components/FormInput';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { Heading } from 'src/components/ui/heading';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { APP_NAME, SCREENS_NAME } from 'src/constants';
import * as Yup from 'yup';
import { ILoginPayload, useLogin } from './services';

type ILoginForm = Pick<ILoginPayload, 'tenDangNhap' | 'matKhau'>;

const loginSchema: Yup.ObjectSchema<ILoginForm> = Yup.object({
  tenDangNhap: Yup.string().trim().required('Trường này không được để trống'),
  matKhau: Yup.string().required('Trường này không được để trống'),
});

/**
 * @screen
 * @description Màn hình đăng nhập
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function Login() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();

  const { mutate: login, isPending } = useLogin();

  const { control, handleSubmit } = useForm<ILoginForm>({
    defaultValues: { tenDangNhap: '', matKhau: '' },
    resolver: yupResolver(loginSchema),
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit((values) => {
    const payload = {
      ...values,
      deviceId: DeviceInfo.getUniqueIdSync(),
      os: Platform.OS,
      isMobile: true,
    };

    login(payload, {
      onSuccess: (response) => {
        console.log('Login successful:', response);
        if (!response?.data?.accessToken) return;
        navigation.reset({ index: 0, routes: [{ name: SCREENS_NAME.HOME_BOTTOMS_TABS }] });
      },
    });
  });

  return (
    <SafeAreaViewCustom edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <VStack space="lg" className="flex-1 justify-center px-6">
          <Heading size="3xl" className="mb-8 text-center">
            {APP_NAME}
          </Heading>

          <FormInput
            control={control}
            name="tenDangNhap"
            label="Tên đăng nhập"
            inputClassName="h-12"
            autoCapitalize="none"
          />

          <FormInput
            control={control}
            name="matKhau"
            label="Mật khẩu"
            inputClassName="h-12"
            type="password"
            onSubmitEditing={() => onSubmit()}
          />

          <Button size="lg" className="mt-4 h-12" isDisabled={isPending} onPress={() => onSubmit()}>
            {isPending && <ButtonSpinner color={theme.WHITE} />}
            <ButtonText>Đăng nhập</ButtonText>
          </Button>
        </VStack>
      </KeyboardAvoidingView>
    </SafeAreaViewCustom>
  );
}
