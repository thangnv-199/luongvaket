import { yupResolver } from '@hookform/resolvers/yup';
import { useAtomValue } from 'jotai';
import { useEffect, useRef } from 'react';
import { Control, Controller, useForm, useWatch } from 'react-hook-form';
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
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { Textarea, TextareaInput } from 'src/components/ui/textarea';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { MONTH_FORMAT } from 'src/constants';
import * as Yup from 'yup';
import BonusSection from '../../components/BonusSection';
import SalarySection from '../../components/SalarySection';
import {
  EHINH_THUC_LAM_VIEC,
  HINH_THUC_LAM_VIEC_LABEL,
  useGetNoiLamViec,
  useLuuNoiLamViec,
  useXoaNoiLamViec,
  DS_VUNG_LUONG,
  EVUNG_LUONG,
  VUNG_LUONG_LABEL,
  VUNG_LUONG_MO_TA,
  vungLuongAtom,
} from '../../services';
import {
  formatThangKhiGo,
  isoSangThangHienThi,
  isThangHopLe,
  thangHienTaiIso,
  thangHienThiSangIso,
} from '../../utils';

/** Giá trị form: trường text là chuỗi (rỗng = chưa nhập), tháng dạng MM/YYYY */
interface IFormValues {
  tenCongTy: string;
  chucDanh: string;
  hinhThuc: EHINH_THUC_LAM_VIEC | '';
  diaDiem: string;
  vungLuong: EVUNG_LUONG;
  batDau: string;
  dangLam: boolean;
  ketThuc: string;
  moTa: string;
  ghiChu: string;
}

const DEFAULT_VALUES: IFormValues = {
  tenCongTy: '',
  chucDanh: '',
  hinhThuc: EHINH_THUC_LAM_VIEC.TOAN_THOI_GIAN,
  diaDiem: '',
  vungLuong: EVUNG_LUONG.I,
  batDau: '',
  dangLam: false,
  ketThuc: '',
  moTa: '',
  ghiChu: '',
};

const THANG_KHONG_HOP_LE = `Tháng không hợp lệ (${MONTH_FORMAT})`;

/** Tháng (MM/YYYY hợp lệ) không ở tương lai */
const khongTuongLai = (v?: string) =>
  !v || !isThangHopLe(v) || thangHienThiSangIso(v)! <= thangHienTaiIso();

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  tenCongTy: Yup.string().trim().required('Vui lòng nhập tên công ty'),
  chucDanh: Yup.string().trim().required('Vui lòng nhập chức danh'),
  hinhThuc: Yup.mixed<EHINH_THUC_LAM_VIEC | ''>().defined(),
  diaDiem: Yup.string().defined(),
  vungLuong: Yup.mixed<EVUNG_LUONG>().required(),
  batDau: Yup.string()
    .required('Vui lòng nhập tháng bắt đầu')
    .test('thang-hop-le', THANG_KHONG_HOP_LE, (v) => isThangHopLe(v))
    .test('khong-tuong-lai', 'Tháng bắt đầu không được ở tương lai', khongTuongLai),
  dangLam: Yup.boolean().defined(),
  // Chỉ bắt buộc khi đã nghỉ (không bật "Đang làm ở đây")
  ketThuc: Yup.string()
    .defined()
    .test('bat-buoc', 'Vui lòng nhập tháng kết thúc', (v, ctx) => ctx.parent.dangLam || !!v?.trim())
    .test(
      'thang-hop-le',
      THANG_KHONG_HOP_LE,
      (v, ctx) => ctx.parent.dangLam || !v || isThangHopLe(v)
    )
    .test(
      'khong-tuong-lai',
      'Tháng kết thúc không được ở tương lai',
      (v, ctx) => ctx.parent.dangLam || khongTuongLai(v)
    )
    .test('sau-bat-dau', 'Tháng kết thúc phải sau tháng bắt đầu', (v, ctx) => {
      const { dangLam, batDau } = ctx.parent as IFormValues;
      if (dangLam || !v || !isThangHopLe(v) || !isThangHopLe(batDau)) return true;
      return thangHienThiSangIso(v)! >= thangHienThiSangIso(batDau)!;
    }),
  moTa: Yup.string().defined(),
  ghiChu: Yup.string().defined(),
});

/** Chuỗi rỗng => null khi lưu */
const rongThanhNull = (value: string) => value.trim() || null;

/** Ô nhập nhiều dòng nối với react-hook-form */
const FormTextarea = ({
  control,
  name,
  label,
  placeholder,
}: {
  control: Control<IFormValues>;
  name: 'moTa' | 'ghiChu';
  label: string;
  placeholder?: string;
}) => (
  <FormControl>
    <FormControlLabel>
      <FormControlLabelText>{label}</FormControlLabelText>
    </FormControlLabel>
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Textarea className="h-[110px]">
          <TextareaInput
            textAlignVertical="top"
            placeholder={placeholder}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        </Textarea>
      )}
    />
  </FormControl>
);

/**
 * @screen
 * @description Thêm/sửa 1 nơi làm việc (SQLite). Có noiLamViecId => sửa (kèm nút xoá)
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function WorkplaceForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'WorkplaceForm'>();
  const noiLamViecId = params?.noiLamViecId;

  const { data: noiLamViec, isLoading } = useGetNoiLamViec({ params: noiLamViecId });
  const vungChung = useAtomValue(vungLuongAtom);
  const {
    mutate: luuNoiLamViec,
    mutateAsync: luuNoiLamViecAsync,
    isPending: isSaving,
  } = useLuuNoiLamViec();
  const { mutate: xoaNoiLamViec, isPending: isDeleting } = useXoaNoiLamViec();

  const { control, handleSubmit, reset, setValue, clearErrors, trigger, formState } =
    useForm<IFormValues>({
      defaultValues: DEFAULT_VALUES,
      resolver: yupResolver(validationSchema),
      mode: 'onTouched',
    });

  const dangLam = useWatch({ control, name: 'dangLam' });
  const batDau = useWatch({ control, name: 'batDau' });
  const loiKetThuc = !!formState.errors.ketThuc;

  // Thêm mới: vùng lương mặc định theo vùng chung
  useEffect(() => {
    if (!noiLamViecId) setValue('vungLuong', vungChung);
  }, [noiLamViecId, vungChung, setValue]);

  // Đổ dữ liệu đã lưu vào form (chế độ sửa)
  useEffect(() => {
    if (!noiLamViec) return;
    reset({
      tenCongTy: noiLamViec.tenCongTy,
      chucDanh: noiLamViec.chucDanh,
      hinhThuc: noiLamViec.hinhThuc ?? '',
      diaDiem: noiLamViec.diaDiem ?? '',
      vungLuong: noiLamViec.vungLuong ?? vungChung,
      batDau: isoSangThangHienThi(noiLamViec.batDau),
      dangLam: !noiLamViec.ketThuc,
      ketThuc: isoSangThangHienThi(noiLamViec.ketThuc),
      moTa: noiLamViec.moTa ?? '',
      ghiChu: noiLamViec.ghiChu ?? '',
    });
  }, [noiLamViec, reset]);

  // Sửa tháng bắt đầu => kiểm tra lại lỗi "kết thúc phải sau bắt đầu" đang hiện
  useEffect(() => {
    if (loiKetThuc) trigger('ketThuc');
  }, [batDau]);

  const taoPayload = (values: IFormValues) => ({
    id: noiLamViecId,
    tenCongTy: values.tenCongTy.trim(),
    chucDanh: values.chucDanh.trim(),
    hinhThuc: values.hinhThuc || null,
    diaDiem: rongThanhNull(values.diaDiem),
    vungLuong: values.vungLuong,
    batDau: thangHienThiSangIso(values.batDau)!,
    ketThuc: values.dangLam ? null : thangHienThiSangIso(values.ketThuc),
    moTa: rongThanhNull(values.moTa),
    ghiChu: rongThanhNull(values.ghiChu),
  });

  const onSubmit = handleSubmit((values) => {
    luuNoiLamViec(taoPayload(values), {
      onSuccess: () => {
        Toast.show({ type: 'success', text1: 'Đã lưu nơi làm việc' });
        navigation.goBack();
      },
    });
  });

  /**
   * Thêm mới mà bấm thêm lương/thưởng: lưu nơi làm việc trước để có id, chuyển màn này sang chế
   * độ sửa (quay lại vẫn ở đây, thấy lương/thưởng vừa thêm). Form chưa hợp lệ / lỗi => null
   */
  const dangLuuTruoc = useRef(false);
  const luuTruoc = async () => {
    // Bấm thêm liên tiếp khi đang lưu => bỏ qua (tránh tạo 2 nơi làm việc)
    if (dangLuuTruoc.current) return null;
    dangLuuTruoc.current = true;
    let id: number | null = null;
    await handleSubmit(
      async (values) => {
        id = await luuNoiLamViecAsync(taoPayload(values)).catch(() => null);
      },
      () => {
        Toast.show({
          type: 'error',
          text1: 'Chưa lưu được nơi làm việc',
          text2: 'Nhập đủ thông tin bắt buộc trước khi thêm lương, thưởng',
        });
      }
    )().finally(() => {
      dangLuuTruoc.current = false;
    });
    if (id) {
      Toast.show({ type: 'success', text1: 'Đã lưu nơi làm việc' });
      navigation.setParams({ noiLamViecId: id });
    }
    return id;
  };

  const handleDelete = () => {
    if (!noiLamViec) return;
    Alert.alert(
      'Xoá nơi làm việc',
      `Xoá "${noiLamViec.chucDanh}" tại ${noiLamViec.tenCongTy} cùng lương, thưởng của vị trí này? Không thể hoàn tác.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: () =>
            xoaNoiLamViec(noiLamViec.id, {
              onSuccess: () => {
                Toast.show({ type: 'success', text1: 'Đã xoá nơi làm việc' });
                navigation.goBack();
              },
            }),
        },
      ]
    );
  };

  if (noiLamViecId && isLoading) return <LoadingScreen />;
  if (noiLamViecId && !noiLamViec) return <EmptyData message="Không tìm thấy nơi làm việc" />;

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
          <FormInput
            control={control}
            name="tenCongTy"
            label="Tên công ty"
            isRequired
            autoCapitalize="words"
          />
          <FormInput
            control={control}
            name="chucDanh"
            label="Chức danh"
            isRequired
            placeholder="VD: Lập trình viên mobile"
          />

          <Controller
            control={control}
            name="hinhThuc"
            render={({ field }) => (
              <VStack space="xs">
                <Text size="sm" className="font-medium text-foreground">
                  Hình thức
                </Text>
                <HStack className="flex-wrap gap-2">
                  {Object.values(EHINH_THUC_LAM_VIEC).map((hinhThuc) => {
                    const selected = field.value === hinhThuc;
                    return (
                      <Pressable
                        key={hinhThuc}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        // Bấm lại lựa chọn đang chọn => bỏ chọn
                        onPress={() => field.onChange(selected ? '' : hinhThuc)}
                        className={`rounded-full border px-3.5 py-2 ${
                          selected ? 'border-primary bg-primary/10' : 'border-border'
                        }`}
                      >
                        <Text
                          size="sm"
                          className={selected ? 'font-medium text-primary' : 'text-foreground'}
                        >
                          {HINH_THUC_LAM_VIEC_LABEL[hinhThuc]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </HStack>
              </VStack>
            )}
          />

          <FormInput
            control={control}
            name="diaDiem"
            label="Địa điểm"
            placeholder="VD: Hà Nội"
            autoCapitalize="words"
          />

          <Controller
            control={control}
            name="vungLuong"
            render={({ field }) => (
              <VStack space="xs">
                <Text size="sm" className="font-medium text-foreground">
                  Vùng lương tối thiểu
                </Text>
                <HStack className="gap-2">
                  {DS_VUNG_LUONG.map((vung) => {
                    const selected = field.value === vung;
                    return (
                      <Pressable
                        key={vung}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        onPress={() => field.onChange(vung)}
                        className={`flex-1 items-center rounded-lg border py-2 ${
                          selected ? 'border-primary bg-primary/10' : 'border-border'
                        }`}
                      >
                        <Text
                          size="sm"
                          className={selected ? 'font-medium text-primary' : 'text-foreground'}
                        >
                          {VUNG_LUONG_LABEL[vung]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </HStack>
                <Text size="xs" className="text-muted-foreground">
                  {VUNG_LUONG_MO_TA[field.value]} Dùng để kiểm tra mức đóng BHXH tối thiểu.
                </Text>
              </VStack>
            )}
          />

          <Text className="mt-2 font-semibold text-muted-foreground">Thời gian</Text>

          <Controller
            control={control}
            name="dangLam"
            render={({ field }) => (
              <HStack className="items-center gap-3 rounded-xl bg-secondary px-4 py-3">
                <Text className="flex-1 font-medium">Đang làm ở đây</Text>
                <Switch
                  accessibilityLabel="Đang làm ở đây"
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
                label="Bắt đầu"
                isRequired
                placeholder={MONTH_FORMAT}
                keyboardType="number-pad"
                maxLength={7}
                formatValue={formatThangKhiGo}
              />
            </VStack>
            <VStack className="flex-1">
              {dangLam ? (
                <VStack space="xs">
                  <Text size="sm" className="font-medium text-foreground">
                    Kết thúc
                  </Text>
                  <HStack className="h-11 items-center">
                    <Text className="text-muted-foreground">Hiện tại</Text>
                  </HStack>
                </VStack>
              ) : (
                <FormInput
                  control={control}
                  name="ketThuc"
                  label="Kết thúc"
                  isRequired
                  placeholder={MONTH_FORMAT}
                  keyboardType="number-pad"
                  maxLength={7}
                  formatValue={formatThangKhiGo}
                />
              )}
            </VStack>
          </HStack>

          {/* Lương, thưởng lưu riêng (màn SalaryForm, OtherIncomeForm) theo id vị trí: thêm mới thì
              bấm thêm sẽ lưu nơi làm việc trước */}
          <VStack className="mt-2 gap-6">
            {!noiLamViec && (
              <Text size="sm" className="-mb-3 text-muted-foreground">
                Bấm thêm lương / thưởng sẽ lưu nơi làm việc trước
              </Text>
            )}
            <SalarySection noiLamViecId={noiLamViec?.id ?? null} luuTruoc={luuTruoc} />
            <BonusSection noiLamViecId={noiLamViec?.id ?? null} luuTruoc={luuTruoc} />
          </VStack>

          <Text className="mt-2 font-semibold text-muted-foreground">Thêm</Text>
          <FormTextarea
            control={control}
            name="moTa"
            label="Mô tả công việc"
            placeholder="Công việc chính, dự án, công nghệ..."
          />
          <FormTextarea
            control={control}
            name="ghiChu"
            label="Ghi chú"
            placeholder="VD: lý do nghỉ việc"
          />

          <Button className="mt-2 h-12" isDisabled={isBusy} onPress={() => onSubmit()}>
            {isSaving && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
            <ButtonText>Lưu</ButtonText>
          </Button>

          {!!noiLamViec && (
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
