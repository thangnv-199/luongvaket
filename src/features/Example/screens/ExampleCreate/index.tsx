import { useFormik } from 'formik';
import Toast from 'react-native-toast-message';
import { Box } from 'src/components/ui/box';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelAstrick,
  FormControlLabelText,
} from 'src/components/ui/form-control';
import { Input, InputField } from 'src/components/ui/input';
import { Textarea, TextareaInput } from 'src/components/ui/textarea';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import * as Yup from 'yup';
import { ICreateExamplePayload, useCreateExample } from '../../services';

/**
 * @screen
 * @description Màn hình tạo mới ví dụ. Mẫu form: Formik + Yup + mutation
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function ExampleCreate() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();

  const { mutate: createExample, isPending } = useCreateExample();

  const formik = useFormik<ICreateExamplePayload>({
    initialValues: { ten: '', moTa: '' },
    validationSchema: Yup.object({
      ten: Yup.string().trim().required('Trường này không được để trống'),
    }),
    onSubmit: (values) => {
      // Lỗi đã được interceptor hiển thị Toast, ở đây chỉ xử lý thành công
      createExample(values, {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Tạo mới thành công' });
          navigation.goBack();
        },
      });
    },
  });

  return (
    <Box className="flex-1 bg-background p-4">
      <VStack space="lg">
        <FormControl isRequired isInvalid={!!formik.touched.ten && !!formik.errors.ten}>
          <FormControlLabel>
            <FormControlLabelText>Tên</FormControlLabelText>
            <FormControlLabelAstrick />
          </FormControlLabel>
          <Input className="h-11">
            <InputField
              value={formik.values.ten}
              onChangeText={formik.handleChange('ten')}
              onBlur={formik.handleBlur('ten')}
            />
          </Input>
          <FormControlError>
            <FormControlErrorText>{formik.errors.ten}</FormControlErrorText>
          </FormControlError>
        </FormControl>

        <FormControl>
          <FormControlLabel>
            <FormControlLabelText>Mô tả</FormControlLabelText>
          </FormControlLabel>
          <Textarea className="h-[120px]">
            <TextareaInput
              textAlignVertical="top"
              value={formik.values.moTa}
              onChangeText={formik.handleChange('moTa')}
            />
          </Textarea>
        </FormControl>

        <Button isDisabled={isPending} onPress={() => formik.handleSubmit()}>
          {isPending && <ButtonSpinner color={theme.WHITE} />}
          <ButtonText>Lưu</ButtonText>
        </Button>
      </VStack>
    </Box>
  );
}
