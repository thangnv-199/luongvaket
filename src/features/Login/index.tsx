import { useFormik } from 'formik';
import { KeyboardAvoidingView, Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from 'src/components/ui/form-control';
import { Heading } from 'src/components/ui/heading';
import { Input, InputField } from 'src/components/ui/input';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { APP_NAME, SCREENS_NAME } from 'src/constants';
import * as Yup from 'yup';
import { ILoginPayload, useLogin } from './services';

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

  const formik = useFormik<Pick<ILoginPayload, 'tenDangNhap' | 'matKhau'>>({
    initialValues: { tenDangNhap: '', matKhau: '' },
    validationSchema: Yup.object({
      tenDangNhap: Yup.string().trim().required('Trường này không được để trống'),
      matKhau: Yup.string().required('Trường này không được để trống'),
    }),
    onSubmit: (values) => {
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
    },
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

          <FormControl isInvalid={!!formik.touched.tenDangNhap && !!formik.errors.tenDangNhap}>
            <FormControlLabel>
              <FormControlLabelText>Tên đăng nhập</FormControlLabelText>
            </FormControlLabel>
            <Input className="h-12">
              <InputField
                autoCapitalize="none"
                value={formik.values.tenDangNhap}
                onChangeText={formik.handleChange('tenDangNhap')}
                onBlur={formik.handleBlur('tenDangNhap')}
              />
            </Input>
            <FormControlError>
              <FormControlErrorText>{formik.errors.tenDangNhap}</FormControlErrorText>
            </FormControlError>
          </FormControl>

          <FormControl isInvalid={!!formik.touched.matKhau && !!formik.errors.matKhau}>
            <FormControlLabel>
              <FormControlLabelText>Mật khẩu</FormControlLabelText>
            </FormControlLabel>
            <Input className="h-12">
              <InputField
                type="password"
                value={formik.values.matKhau}
                onChangeText={formik.handleChange('matKhau')}
                onBlur={formik.handleBlur('matKhau')}
                onSubmitEditing={() => formik.handleSubmit()}
              />
            </Input>
            <FormControlError>
              <FormControlErrorText>{formik.errors.matKhau}</FormControlErrorText>
            </FormControlError>
          </FormControl>

          <Button
            size="lg"
            className="mt-4 h-12"
            isDisabled={isPending}
            onPress={() => formik.handleSubmit()}
          >
            {isPending && <ButtonSpinner color={theme.WHITE} />}
            <ButtonText>Đăng nhập</ButtonText>
          </Button>
        </VStack>
      </KeyboardAvoidingView>
    </SafeAreaViewCustom>
  );
}
