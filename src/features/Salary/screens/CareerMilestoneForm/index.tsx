import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import EmptyData from 'src/components/EmptyData';
import FormInput from 'src/components/FormInput';
import LoadingScreen from 'src/components/LoadingScreen';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from 'src/components/ui/form-control';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { Textarea, TextareaInput } from 'src/components/ui/textarea';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { MONTH_FORMAT } from 'src/constants';
import * as Yup from 'yup';
import {
  ELOAI_MOC_TU_THEM,
  LOAI_MOC_TU_THEM_LABEL,
  useGetDanhSachNoiLamViec,
  useGetMocTuThem,
  useLuuMocTuThem,
  useXoaMocTuThem,
} from '../../services';
import {
  formatThangKhiGo,
  isoSangThangHienThi,
  isThangHopLe,
  thangHienTaiIso,
  thangHienThiSangIso,
} from '../../utils';

/** Giá trị form: tháng dạng MM/YYYY */
interface IFormValues {
  loai: ELOAI_MOC_TU_THEM;
  tieuDe: string;
  thang: string;
  noiLamViecId: number | null;
  moTa: string;
}

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  loai: Yup.mixed<ELOAI_MOC_TU_THEM>().oneOf(Object.values(ELOAI_MOC_TU_THEM)).required(),
  tieuDe: Yup.string().trim().required('Vui lòng nhập tên mốc').max(100, 'Tối đa 100 ký tự'),
  thang: Yup.string()
    .required('Vui lòng nhập tháng')
    .test('thang-hop-le', `Tháng không hợp lệ (${MONTH_FORMAT})`, (v) => isThangHopLe(v)),
  noiLamViecId: Yup.number().nullable().defined(),
  moTa: Yup.string().defined(),
});

const PLACEHOLDER_TIEU_DE: Record<ELOAI_MOC_TU_THEM, string> = {
  [ELOAI_MOC_TU_THEM.CHUNG_CHI]: 'VD: AWS Solutions Architect',
  [ELOAI_MOC_TU_THEM.KHEN_THUONG]: 'VD: Nhân viên xuất sắc năm',
  [ELOAI_MOC_TU_THEM.DU_AN]: 'VD: Ra mắt ứng dụng X',
  [ELOAI_MOC_TU_THEM.HOC_TAP]: 'VD: Tốt nghiệp thạc sĩ',
  [ELOAI_MOC_TU_THEM.KHAC]: 'VD: Lần đầu dẫn dắt team',
};

/** Chip chọn (bấm lại lựa chọn đang chọn không bỏ chọn) */
const Chip = ({
  nhan,
  selected,
  onPress,
}: {
  nhan: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="radio"
    accessibilityState={{ selected }}
    onPress={onPress}
    className={`rounded-full border px-3.5 py-2 ${
      selected ? 'border-primary bg-primary/10' : 'border-border'
    }`}
  >
    <Text size="sm" className={selected ? 'font-medium text-primary' : 'text-foreground'}>
      {nhan}
    </Text>
  </Pressable>
);

/**
 * @screen
 * @description Thêm/sửa 1 mốc sự nghiệp tự thêm (SQLite): loại (chứng chỉ, khen thưởng, dự án,
 * học tập, khác), tên mốc, tháng, nơi làm việc (tuỳ chọn), mô tả. Có mocId => sửa (kèm nút xoá)
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function CareerMilestoneForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'CareerMilestoneForm'>();
  const mocId = params?.mocId;

  const { data: moc, isLoading } = useGetMocTuThem({ params: mocId });
  const { data: dsNoiLamViec } = useGetDanhSachNoiLamViec();
  const { mutate: luuMocTuThem, isPending: isSaving } = useLuuMocTuThem();
  const { mutate: xoaMocTuThem, isPending: isDeleting } = useXoaMocTuThem();

  const { control, handleSubmit, reset, watch } = useForm<IFormValues>({
    defaultValues: {
      loai: ELOAI_MOC_TU_THEM.CHUNG_CHI,
      tieuDe: '',
      thang: isoSangThangHienThi(thangHienTaiIso()),
      noiLamViecId: null,
      moTa: '',
    },
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });
  const loai = watch('loai');

  useEffect(() => {
    if (!moc) return;
    reset({
      loai: moc.loai,
      tieuDe: moc.tieuDe,
      thang: isoSangThangHienThi(moc.thang),
      noiLamViecId: moc.noiLamViecId,
      moTa: moc.moTa ?? '',
    });
  }, [moc, reset]);

  const onSubmit = handleSubmit((values) => {
    luuMocTuThem(
      {
        id: mocId,
        loai: values.loai,
        tieuDe: values.tieuDe.trim(),
        thang: thangHienThiSangIso(values.thang)!,
        noiLamViecId: values.noiLamViecId,
        moTa: values.moTa.trim() || null,
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu mốc' });
          navigation.goBack();
        },
      }
    );
  });

  const handleDelete = () => {
    if (!moc) return;
    Alert.alert('Xoá mốc', `Xoá mốc "${moc.tieuDe}"? Không thể hoàn tác.`, [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Xoá',
        style: 'destructive',
        onPress: () =>
          xoaMocTuThem(moc.id, {
            onSuccess: () => {
              Toast.show({ type: 'success', text1: 'Đã xoá mốc' });
              navigation.goBack();
            },
          }),
      },
    ]);
  };

  if (mocId && isLoading) return <LoadingScreen />;
  if (mocId && !moc) return <EmptyData message="Không tìm thấy mốc" />;

  const isBusy = isSaving || isDeleting;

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
          <Controller
            control={control}
            name="loai"
            render={({ field }) => (
              <VStack space="xs">
                <Text size="sm" className="font-medium text-foreground">
                  Loại mốc
                </Text>
                <HStack className="flex-wrap gap-2">
                  {Object.values(ELOAI_MOC_TU_THEM).map((item) => (
                    <Chip
                      key={item}
                      nhan={LOAI_MOC_TU_THEM_LABEL[item]}
                      selected={field.value === item}
                      onPress={() => field.onChange(item)}
                    />
                  ))}
                </HStack>
              </VStack>
            )}
          />

          <FormInput
            control={control}
            name="tieuDe"
            label="Tên mốc"
            isRequired
            placeholder={PLACEHOLDER_TIEU_DE[loai]}
            maxLength={100}
          />

          <FormInput
            control={control}
            name="thang"
            label="Tháng"
            isRequired
            placeholder={MONTH_FORMAT}
            keyboardType="number-pad"
            maxLength={7}
            formatValue={formatThangKhiGo}
          />

          {!!dsNoiLamViec?.length && (
            <Controller
              control={control}
              name="noiLamViecId"
              render={({ field }) => (
                <VStack space="xs">
                  <Text size="sm" className="font-medium text-foreground">
                    Nơi làm việc (tuỳ chọn)
                  </Text>
                  <HStack className="flex-wrap gap-2">
                    <Chip
                      nhan="Không gắn"
                      selected={field.value === null}
                      onPress={() => field.onChange(null)}
                    />
                    {dsNoiLamViec.map((item) => (
                      <Chip
                        key={item.id}
                        nhan={`${item.chucDanh} · ${item.tenCongTy}`}
                        selected={field.value === item.id}
                        onPress={() => field.onChange(item.id)}
                      />
                    ))}
                  </HStack>
                </VStack>
              )}
            />
          )}

          <FormControl>
            <FormControlLabel>
              <FormControlLabelText>Mô tả</FormControlLabelText>
            </FormControlLabel>
            <Controller
              control={control}
              name="moTa"
              render={({ field }) => (
                <Textarea className="h-[90px]">
                  <TextareaInput
                    textAlignVertical="top"
                    placeholder="VD: Điểm 850/1000, hiệu lực 3 năm"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                </Textarea>
              )}
            />
          </FormControl>

          <Button className="mt-2 h-12" isDisabled={isBusy} onPress={() => onSubmit()}>
            {isSaving && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
            <ButtonText>Lưu</ButtonText>
          </Button>

          {!!moc && (
            <Button
              variant="outline"
              className="h-12 border-destructive"
              isDisabled={isBusy}
              onPress={handleDelete}
            >
              {isDeleting && <ButtonSpinner color={theme.TEXT_ERROR} />}
              <ButtonText className="text-destructive">Xoá</ButtonText>
            </Button>
          )}
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
