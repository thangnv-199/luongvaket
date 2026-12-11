import { yupResolver } from '@hookform/resolvers/yup';
import { useSetAtom } from 'jotai';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import Toast from 'react-native-toast-message';
import FormInput from 'src/components/FormInput';
import { Ionicon } from 'src/components/Icons';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import * as Yup from 'yup';
import { xacThucNeuBatKhoa } from 'src/features/AppLock/services';
import { lanSaoLuuAtom, MAT_KHAU_TOI_THIEU, saoLuuDuLieu } from '../../services';

interface IFormValues {
  datMatKhau: boolean;
  matKhau: string;
  nhapLai: string;
}

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  datMatKhau: Yup.boolean().defined(),
  matKhau: Yup.string()
    .defined()
    .when('datMatKhau', {
      is: true,
      then: (schema) =>
        schema
          .required('Vui lòng nhập mật khẩu')
          .min(MAT_KHAU_TOI_THIEU, `Tối thiểu ${MAT_KHAU_TOI_THIEU} ký tự`),
    }),
  nhapLai: Yup.string()
    .defined()
    .when('datMatKhau', {
      is: true,
      then: (schema) =>
        schema
          .required('Vui lòng nhập lại mật khẩu')
          .oneOf([Yup.ref('matKhau')], 'Mật khẩu nhập lại không khớp'),
    }),
});

/**
 * @component
 * @description Phần "Sao lưu" ở màn Sao lưu & khôi phục: tuỳ chọn đặt mật khẩu (mã hoá file),
 * nút sao lưu => xác thực vân tay (nếu bật khoá app) => tạo file => hộp thoại lưu file của hệ thống
 */
export default function BackupSection() {
  const theme = useAppTheme();
  const setLanSaoLuu = useSetAtom(lanSaoLuuAtom);
  const [dangSaoLuu, setDangSaoLuu] = useState(false);

  const { control, handleSubmit, watch, reset } = useForm<IFormValues>({
    defaultValues: { datMatKhau: true, matKhau: '', nhapLai: '' },
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });
  const datMatKhau = watch('datMatKhau');

  const onSubmit = handleSubmit(async (values) => {
    if (!(await xacThucNeuBatKhoa('Xác thực để sao lưu dữ liệu'))) return;
    setDangSaoLuu(true);
    try {
      const tenFile = await saoLuuDuLieu(values.datMatKhau ? values.matKhau : null);
      if (!tenFile) return;
      setLanSaoLuu(new Date().toISOString());
      reset({ datMatKhau: values.datMatKhau, matKhau: '', nhapLai: '' });
      Toast.show({ type: 'success', text1: 'Đã sao lưu', text2: tenFile });
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Không sao lưu được', text2: String(error) });
    } finally {
      setDangSaoLuu(false);
    }
  });

  return (
    <VStack space="md">
      <Controller
        control={control}
        name="datMatKhau"
        render={({ field }) => (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: field.value }}
            onPress={() => field.onChange(!field.value)}
            className="flex-row items-center gap-3 active:opacity-70"
          >
            <Ionicon
              name={field.value ? 'checkbox' : 'square-outline'}
              size={22}
              color={field.value ? theme.PRIMARY : theme.TEXT_TERNARY}
            />
            <VStack className="flex-1">
              <Text className="font-medium">Đặt mật khẩu cho file</Text>
              <Text size="xs" className="text-muted-foreground">
                Mã hoá AES-256, cần mật khẩu khi khôi phục
              </Text>
            </VStack>
          </Pressable>
        )}
      />

      {datMatKhau && (
        <>
          <FormInput
            control={control}
            name="matKhau"
            label="Mật khẩu"
            isRequired
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
          />
          <FormInput
            control={control}
            name="nhapLai"
            label="Nhập lại mật khẩu"
            isRequired
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
            helperText="Quên mật khẩu thì không khôi phục được file này"
          />
        </>
      )}

      <Button className="h-12" isDisabled={dangSaoLuu} onPress={() => onSubmit()}>
        {dangSaoLuu && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
        <ButtonText>{dangSaoLuu ? 'Đang tạo file...' : 'Sao lưu ngay'}</ButtonText>
      </Button>
    </VStack>
  );
}
