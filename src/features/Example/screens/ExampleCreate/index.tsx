import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import Toast from 'react-native-toast-message';
import FormInput from 'src/components/FormInput';
import { Box } from 'src/components/ui/box';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from 'src/components/ui/form-control';
import { Textarea, TextareaInput } from 'src/components/ui/textarea';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import * as Yup from 'yup';
import { ICreateExamplePayload, useCreateExample } from '../../services';

const createExampleSchema: Yup.ObjectSchema<ICreateExamplePayload> = Yup.object({
  ten: Yup.string().trim().required('Trường này không được để trống'),
  moTa: Yup.string(),
});

/**
 * @screen
 * @description Màn hình tạo mới ví dụ. Mẫu form: react-hook-form + Yup (yupResolver) + mutation
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function ExampleCreate() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();

  const { mutate: createExample, isPending } = useCreateExample();

  const { control, handleSubmit } = useForm<ICreateExamplePayload>({
    defaultValues: { ten: '', moTa: '' },
    resolver: yupResolver(createExampleSchema),
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit((values) => {
    // Lỗi đã được interceptor hiển thị Toast, ở đây chỉ xử lý thành công
    createExample(values, {
      onSuccess: () => {
        Toast.show({ type: 'success', text1: 'Tạo mới thành công' });
        navigation.goBack();
      },
    });
  });

  return (
    <Box className="flex-1 bg-background p-4">
      <VStack space="lg">
        <FormInput control={control} name="ten" label="Tên" isRequired />

        <FormControl>
          <FormControlLabel>
            <FormControlLabelText>Mô tả</FormControlLabelText>
          </FormControlLabel>
          <Controller
            control={control}
            name="moTa"
            render={({ field }) => (
              <Textarea className="h-[120px]">
                <TextareaInput
                  textAlignVertical="top"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
              </Textarea>
            )}
          />
        </FormControl>

        <Button isDisabled={isPending} onPress={() => onSubmit()}>
          {isPending && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
          <ButtonText>Lưu</ButtonText>
        </Button>
      </VStack>
    </Box>
  );
}
