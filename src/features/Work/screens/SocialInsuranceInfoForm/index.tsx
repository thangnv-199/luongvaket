import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import FormInput from 'src/components/FormInput';
import LoadingScreen from 'src/components/LoadingScreen';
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
import { DATE_FORMAT } from 'src/constants';
import {
  formatNgayKhiGo,
  isNgayHopLe,
  isoSangNgayHienThi,
  ngayHienThiSangIso,
} from 'src/features/Account/utils';
import * as Yup from 'yup';
import { useGetThongTinBhxh, useLuuThongTinBhxh } from '../../services';

/** Giá trị form: rỗng = chưa nhập, ngày dạng DD/MM/YYYY */
interface IFormValues {
  maSoBhxh: string;
  noiKcbBanDau: string;
  hanTheBhyt: string;
  ghiChu: string;
}

const DEFAULT_VALUES: IFormValues = { maSoBhxh: '', noiKcbBanDau: '', hanTheBhyt: '', ghiChu: '' };

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  maSoBhxh: Yup.string()
    .defined()
    .test('ma-so', 'Mã số BHXH gồm 10 chữ số', (v) => !v || /^\d{10}$/.test(v))
    .required('Vui lòng nhập Mã số BHXH'),
  noiKcbBanDau: Yup.string().defined(),
  hanTheBhyt: Yup.string()
    .defined()
    .test('ngay-hop-le', `Ngày không hợp lệ (${DATE_FORMAT})`, (v) => !v || isNgayHopLe(v)),
  ghiChu: Yup.string().defined(),
});

/** Chuỗi rỗng => null khi lưu */
const rongThanhNull = (value: string) => value.trim() || null;

/**
 * @screen
 * @description Sửa thông tin sổ BHXH / thẻ BHYT (SQLite, 1 dòng). Mở từ màn Bảo hiểm xã hội
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function SocialInsuranceInfoForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { data: thongTin, isLoading } = useGetThongTinBhxh();
  const { mutate: luuThongTin, isPending: isSaving } = useLuuThongTinBhxh();

  const { control, handleSubmit, reset } = useForm<IFormValues>({
    defaultValues: DEFAULT_VALUES,
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    if (!thongTin) return;
    reset({
      maSoBhxh: thongTin.maSoBhxh ?? '',
      noiKcbBanDau: thongTin.noiKcbBanDau ?? '',
      hanTheBhyt: isoSangNgayHienThi(thongTin.hanTheBhyt),
      ghiChu: thongTin.ghiChu ?? '',
    });
  }, [thongTin, reset]);

  const onSubmit = handleSubmit((values) => {
    luuThongTin(
      {
        maSoBhxh: rongThanhNull(values.maSoBhxh),
        noiKcbBanDau: rongThanhNull(values.noiKcbBanDau),
        hanTheBhyt: ngayHienThiSangIso(values.hanTheBhyt),
        ghiChu: rongThanhNull(values.ghiChu),
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu thông tin BHXH' });
          navigation.goBack();
        },
      }
    );
  });

  if (isLoading) return <LoadingScreen />;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <VStack space="lg">
          <FormInput
            isRequired
            control={control}
            name="maSoBhxh"
            label="Mã số BHXH"
            placeholder="10 chữ số (trên sổ hoặc VssID)"
            keyboardType="number-pad"
            maxLength={10}
            formatValue={(text) => text.replace(/\D/g, '')}
          />
          <FormInput
            control={control}
            name="noiKcbBanDau"
            label="Nơi khám chữa bệnh ban đầu"
            placeholder="VD: Bệnh viện Bạch Mai"
          />
          <FormInput
            control={control}
            name="hanTheBhyt"
            label="Hạn thẻ BHYT"
            placeholder={DATE_FORMAT}
            keyboardType="number-pad"
            maxLength={10}
            formatValue={formatNgayKhiGo}
          />

          <FormControl>
            <FormControlLabel>
              <FormControlLabelText>Ghi chú</FormControlLabelText>
            </FormControlLabel>
            <Controller
              control={control}
              name="ghiChu"
              render={({ field }) => (
                <Textarea className="h-[90px]">
                  <TextareaInput
                    textAlignVertical="top"
                    placeholder="VD: sổ đang giữ ở công ty"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                </Textarea>
              )}
            />
          </FormControl>

          <Button className="mt-2 h-12" isDisabled={isSaving} onPress={() => onSubmit()}>
            {isSaving && <ButtonSpinner color={theme.WHITE} />}
            <ButtonText>Lưu</ButtonText>
          </Button>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
