import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Switch } from 'react-native';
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
import { Text } from 'src/components/ui/text';
import { Textarea, TextareaInput } from 'src/components/ui/textarea';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { MONTH_FORMAT } from 'src/constants';
import {
  useGetNoiLamViec,
  useGetQuaTrinhDong,
  useLuuQuaTrinhDong,
  useXoaQuaTrinhDong,
} from '../../services';
import {
  formatThangKhiGo,
  formatTienKhiGo,
  isoSangThangHienThi,
  isThangHopLe,
  thangHienTaiIso,
  thangHienThiSangIso,
  tienSangSo,
} from '../../utils';
import * as Yup from 'yup';
import ContributionLevelSection from '../../components/ContributionLevelSection';

/**
 * Giá trị form: tháng dạng MM/YYYY, số tiền dạng "10.000.000" (rỗng = không nhập).
 * mucDongBanDau chỉ dùng khi thêm mới (áp dụng từ tháng bắt đầu), sửa thì quản lý ở mục Mức đóng
 */
interface IFormValues {
  donVi: string;
  batDau: string;
  dangDong: boolean;
  ketThuc: string;
  mucDongBanDau: string;
  ghiChu: string;
}

const DEFAULT_VALUES: IFormValues = {
  donVi: '',
  batDau: '',
  dangDong: false,
  ketThuc: '',
  mucDongBanDau: '',
  ghiChu: '',
};

const THANG_KHONG_HOP_LE = `Tháng không hợp lệ (${MONTH_FORMAT})`;

/** Tháng (MM/YYYY hợp lệ) không ở tương lai */
const khongTuongLai = (v?: string) =>
  !v || !isThangHopLe(v) || thangHienThiSangIso(v)! <= thangHienTaiIso();

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  donVi: Yup.string().trim().required('Vui lòng nhập đơn vị đóng'),
  batDau: Yup.string()
    .required('Vui lòng nhập tháng bắt đầu')
    .test('thang-hop-le', THANG_KHONG_HOP_LE, (v) => isThangHopLe(v))
    .test('khong-tuong-lai', 'Tháng bắt đầu không được ở tương lai', khongTuongLai),
  dangDong: Yup.boolean().defined(),
  // Chỉ bắt buộc khi đã dừng đóng
  ketThuc: Yup.string()
    .defined()
    .test(
      'bat-buoc',
      'Vui lòng nhập tháng kết thúc',
      (v, ctx) => ctx.parent.dangDong || !!v?.trim()
    )
    .test(
      'thang-hop-le',
      THANG_KHONG_HOP_LE,
      (v, ctx) => ctx.parent.dangDong || !v || isThangHopLe(v)
    )
    .test(
      'khong-tuong-lai',
      'Tháng kết thúc không được ở tương lai',
      (v, ctx) => ctx.parent.dangDong || khongTuongLai(v)
    )
    .test('sau-bat-dau', 'Tháng kết thúc phải sau tháng bắt đầu', (v, ctx) => {
      const { dangDong, batDau } = ctx.parent as IFormValues;
      if (dangDong || !v || !isThangHopLe(v) || !isThangHopLe(batDau)) return true;
      return thangHienThiSangIso(v)! >= thangHienThiSangIso(batDau)!;
    }),
  mucDongBanDau: Yup.string().defined(),
  ghiChu: Yup.string().defined(),
});

/**
 * @screen
 * @description Thêm/sửa 1 giai đoạn đóng BHXH (SQLite). Có quaTrinhDongId => sửa (kèm nút xoá);
 * có goiY => điền sẵn từ nơi làm việc và lưu liên kết
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function SocialInsurancePeriodForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'SocialInsurancePeriodForm'>();
  const quaTrinhDongId = params?.quaTrinhDongId;
  const goiY = params?.goiY;

  const { data: quaTrinh, isLoading } = useGetQuaTrinhDong({ params: quaTrinhDongId });
  const noiLamViecId = quaTrinhDongId ? quaTrinh?.noiLamViecId : goiY?.noiLamViecId;
  const { data: noiLamViec } = useGetNoiLamViec({ params: noiLamViecId ?? undefined });
  const { mutate: luuQuaTrinh, isPending: isSaving } = useLuuQuaTrinhDong();
  const { mutate: xoaQuaTrinh, isPending: isDeleting } = useXoaQuaTrinhDong();

  const { control, handleSubmit, reset, setValue, clearErrors, trigger, formState } =
    useForm<IFormValues>({
      defaultValues: DEFAULT_VALUES,
      resolver: yupResolver(validationSchema),
      mode: 'onTouched',
    });

  const dangDong = useWatch({ control, name: 'dangDong' });
  const batDau = useWatch({ control, name: 'batDau' });
  const loiKetThuc = !!formState.errors.ketThuc;

  // Sửa: đổ dữ liệu đã lưu. Thêm từ gợi ý: điền sẵn đơn vị + thời gian
  useEffect(() => {
    const nguon = quaTrinhDongId ? quaTrinh : goiY;
    if (!nguon) return;
    reset({
      donVi: nguon.donVi,
      batDau: isoSangThangHienThi(nguon.batDau),
      dangDong: !nguon.ketThuc,
      ketThuc: isoSangThangHienThi(nguon.ketThuc),
      mucDongBanDau: '',
      ghiChu: quaTrinh?.ghiChu ?? '',
    });
  }, [quaTrinhDongId, quaTrinh, goiY, reset]);

  // Sửa tháng bắt đầu => kiểm tra lại lỗi "kết thúc phải sau bắt đầu" đang hiện
  useEffect(() => {
    if (loiKetThuc) trigger('ketThuc');
  }, [batDau]);

  const onSubmit = handleSubmit((values) => {
    const mucDongBanDau = tienSangSo(values.mucDongBanDau);
    luuQuaTrinh(
      {
        id: quaTrinhDongId,
        noiLamViecId: noiLamViecId ?? null,
        donVi: values.donVi.trim(),
        batDau: thangHienThiSangIso(values.batDau)!,
        ketThuc: values.dangDong ? null : thangHienThiSangIso(values.ketThuc),
        mucDongBanDau: !quaTrinhDongId && mucDongBanDau > 0 ? mucDongBanDau : null,
        ghiChu: values.ghiChu.trim() || null,
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu quá trình đóng' });
          navigation.goBack();
        },
      }
    );
  });

  const handleDelete = () => {
    if (!quaTrinh) return;
    Alert.alert(
      'Xoá quá trình đóng',
      `Xoá giai đoạn đóng tại ${quaTrinh.donVi} (kèm các mức đóng)? Không thể hoàn tác.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: () =>
            xoaQuaTrinh(quaTrinh.id, {
              onSuccess: () => {
                Toast.show({ type: 'success', text1: 'Đã xoá quá trình đóng' });
                navigation.goBack();
              },
            }),
        },
      ]
    );
  };

  if (quaTrinhDongId && isLoading) return <LoadingScreen />;
  if (quaTrinhDongId && !quaTrinh) return <EmptyData message="Không tìm thấy quá trình đóng" />;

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
          {!!noiLamViec && (
            <Text size="sm" className="text-muted-foreground">
              Liên kết nơi làm việc: {noiLamViec.chucDanh} · {noiLamViec.tenCongTy}
            </Text>
          )}

          <FormInput
            control={control}
            name="donVi"
            label="Đơn vị đóng"
            isRequired
            placeholder="Tên công ty trên sổ BHXH"
            autoCapitalize="words"
          />

          <Controller
            control={control}
            name="dangDong"
            render={({ field }) => (
              <HStack className="items-center gap-3 rounded-xl bg-secondary px-4 py-3">
                <Text className="flex-1 font-medium">Đang đóng ở đơn vị này</Text>
                <Switch
                  accessibilityLabel="Đang đóng ở đơn vị này"
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    if (value) {
                      setValue('ketThuc', '');
                      clearErrors('ketThuc');
                    }
                  }}
                  trackColor={{ false: theme.BORDER_SECONDARY, true: theme.PRIMARY }}
                  thumbColor={theme.WHITE}
                />
              </HStack>
            )}
          />

          <HStack className="items-start gap-3">
            <VStack className="flex-1">
              <FormInput
                control={control}
                name="batDau"
                label="Từ tháng"
                isRequired
                placeholder={MONTH_FORMAT}
                keyboardType="number-pad"
                maxLength={7}
                formatValue={formatThangKhiGo}
              />
            </VStack>
            <VStack className="flex-1">
              {dangDong ? (
                <VStack space="xs">
                  <Text size="sm" className="font-medium text-foreground">
                    Đến tháng
                  </Text>
                  <HStack className="h-11 items-center">
                    <Text className="text-muted-foreground">Hiện tại</Text>
                  </HStack>
                </VStack>
              ) : (
                <FormInput
                  control={control}
                  name="ketThuc"
                  label="Đến tháng"
                  isRequired
                  placeholder={MONTH_FORMAT}
                  keyboardType="number-pad"
                  maxLength={7}
                  formatValue={formatThangKhiGo}
                />
              )}
            </VStack>
          </HStack>

          {/* Thêm mới: nhập mức đầu tiên luôn. Sửa: lịch sử mức đóng lưu riêng (màn LevelForm) */}
          {quaTrinh ? (
            <VStack className="mt-2">
              <ContributionLevelSection quaTrinhDongId={quaTrinh.id} />
            </VStack>
          ) : (
            <VStack space="xs">
              <FormInput
                control={control}
                name="mucDongBanDau"
                label="Mức lương đóng BHXH (VNĐ/tháng)"
                placeholder="VD: 10.000.000"
                keyboardType="number-pad"
                formatValue={formatTienKhiGo}
              />
              <Text size="xs" className="text-muted-foreground">
                Áp dụng từ tháng bắt đầu. Mức đóng thay đổi thì thêm sau khi lưu (mở lại giai đoạn
                này)
              </Text>
            </VStack>
          )}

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
                    placeholder="VD: đã chốt sổ"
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

          {!!quaTrinh && (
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
