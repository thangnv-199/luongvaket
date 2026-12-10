import { ComponentProps } from 'react';
import { Control, FieldPath, FieldValues, useController } from 'react-hook-form';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlHelper,
  FormControlHelperText,
  FormControlLabel,
  FormControlLabelAstrick,
  FormControlLabelText,
} from 'src/components/ui/form-control';
import { Input, InputField } from 'src/components/ui/input';

type InputFieldProps = Omit<ComponentProps<typeof InputField>, 'value' | 'onBlur' | 'onChangeText'>;

export interface IFormInputProps<T extends FieldValues> extends InputFieldProps {
  control: Control<T>;
  name: FieldPath<T>;
  label?: string;
  isRequired?: boolean;
  /** className cho khung Input (mặc định h-11) */
  inputClassName?: string;
  /** Định dạng lại giá trị khi gõ, vd. tự chèn "/" cho ngày */
  formatValue?: (text: string) => string;
  /** Dòng mô tả dưới ô nhập (ẩn khi đang báo lỗi) */
  helperText?: string;
}

/**
 * @component
 * @description Ô nhập text nối với react-hook-form: label (+ dấu * nếu bắt buộc), input, lỗi validate.
 * @example <FormInput control={control} name="hoTen" label="Họ tên" isRequired />
 */
export default function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  isRequired,
  inputClassName = 'h-11',
  formatValue,
  helperText,
  ...inputProps
}: IFormInputProps<T>) {
  const { field, fieldState } = useController({ control, name });

  return (
    <FormControl isRequired={isRequired} isInvalid={!!fieldState.error}>
      {!!label && (
        <FormControlLabel>
          <FormControlLabelText>{label}</FormControlLabelText>
          {isRequired && <FormControlLabelAstrick />}
        </FormControlLabel>
      )}
      <Input className={inputClassName}>
        <InputField
          ref={field.ref}
          value={field.value ?? ''}
          onChangeText={(text) => field.onChange(formatValue ? formatValue(text) : text)}
          onBlur={field.onBlur}
          {...inputProps}
        />
      </Input>
      {!!helperText && !fieldState.error && (
        <FormControlHelper>
          <FormControlHelperText>{helperText}</FormControlHelperText>
        </FormControlHelper>
      )}
      <FormControlError>
        <FormControlErrorText>{fieldState.error?.message}</FormControlErrorText>
      </FormControlError>
    </FormControl>
  );
}
