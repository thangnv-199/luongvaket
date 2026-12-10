import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import EmptyData from 'src/components/EmptyData';
import FormInput from 'src/components/FormInput';
import { Ionicon } from 'src/components/Icons';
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
import {
  formatNgayKhiGo,
  isNgayHopLe,
  isoSangNgayHienThi,
  ngayHienThiSangIso,
} from 'src/features/Account/utils';
import * as Yup from 'yup';
import {
  EQUAN_HE_PHU_THUOC,
  QUAN_HE_PHU_THUOC_LABEL,
  TUOI_CON_PHU_THUOC,
  useGetNguoiPhuThuoc,
  useLuuNguoiPhuThuoc,
  useXoaNguoiPhuThuoc,
} from '../../services';
import {
  formatThangKhiGo,
  isoSangThangHienThi,
  isThangHopLe,
  thangHienTaiIso,
  thangHienThiSangIso,
} from '../../utils';
import { thangCuoiDuoiTuoi } from '../../utils/dependent';

/** Giá trị form: chuỗi rỗng = chưa nhập, ngày DD/MM/YYYY, tháng MM/YYYY */
interface IFormValues {
  quanHe: EQUAN_HE_PHU_THUOC;
  hoTen: string;
  ngaySinh: string;
  maSoThue: string;
  tuThang: string;
  denThang: string;
  ghiChu: string;
}

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  quanHe: Yup.mixed<EQUAN_HE_PHU_THUOC>().oneOf(Object.values(EQUAN_HE_PHU_THUOC)).required(),
  hoTen: Yup.string().trim().required('Vui lòng nhập họ tên').max(100, 'Tối đa 100 ký tự'),
  ngaySinh: Yup.string()
    .defined()
    .test('ngay-hop-le', 'Ngày không hợp lệ (DD/MM/YYYY)', (v) => !v || isNgayHopLe(v))
    .test(
      'khong-tuong-lai',
      'Ngày sinh không được ở tương lai',
      (v) => !v || !isNgayHopLe(v) || ngayHienThiSangIso(v)! <= new Date().toISOString()
    ),
  maSoThue: Yup.string().defined(),
  tuThang: Yup.string()
    .required('Vui lòng nhập tháng bắt đầu')
    .test('thang-hop-le', `Tháng không hợp lệ (${MONTH_FORMAT})`, (v) => isThangHopLe(v)),
  denThang: Yup.string()
    .defined()
    .test('thang-hop-le', `Tháng không hợp lệ (${MONTH_FORMAT})`, (v) => !v || isThangHopLe(v))
    .test('sau-bat-dau', 'Tháng kết thúc phải từ tháng bắt đầu trở đi', function (v) {
      const { tuThang } = this.parent as IFormValues;
      if (!v || !isThangHopLe(v) || !isThangHopLe(tuThang)) return true;
      return thangHienThiSangIso(v)! >= thangHienThiSangIso(tuThang)!;
    }),
  ghiChu: Yup.string().defined(),
});

/** Chỉ giữ chữ số (mã số thuế) */
const chiGiuSo = (text: string) => text.replace(/\D/g, '');

/** Chip chọn quan hệ */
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
 * @description Thêm/sửa 1 người phụ thuộc giảm trừ gia cảnh (SQLite): quan hệ, họ tên, ngày sinh,
 * mã số thuế, tháng bắt đầu / kết thúc giảm trừ, ghi chú. Con có ngày sinh mà chưa nhập tháng kết
 * thúc => gợi ý tháng cuối trước 18 tuổi. Có nguoiPhuThuocId => sửa (kèm nút xoá)
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function DependentForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'DependentForm'>();
  const nguoiPhuThuocId = params?.nguoiPhuThuocId;

  const { data: nguoiPhuThuoc, isLoading } = useGetNguoiPhuThuoc({ params: nguoiPhuThuocId });
  const { mutate: luuNguoiPhuThuoc, isPending: isSaving } = useLuuNguoiPhuThuoc();
  const { mutate: xoaNguoiPhuThuoc, isPending: isDeleting } = useXoaNguoiPhuThuoc();

  const { control, handleSubmit, reset, watch, setValue } = useForm<IFormValues>({
    defaultValues: {
      quanHe: EQUAN_HE_PHU_THUOC.CON,
      hoTen: '',
      ngaySinh: '',
      maSoThue: '',
      tuThang: isoSangThangHienThi(thangHienTaiIso()),
      denThang: '',
      ghiChu: '',
    },
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    if (!nguoiPhuThuoc) return;
    reset({
      quanHe: nguoiPhuThuoc.quanHe,
      hoTen: nguoiPhuThuoc.hoTen,
      ngaySinh: isoSangNgayHienThi(nguoiPhuThuoc.ngaySinh),
      maSoThue: nguoiPhuThuoc.maSoThue ?? '',
      tuThang: isoSangThangHienThi(nguoiPhuThuoc.tuThang),
      denThang: isoSangThangHienThi(nguoiPhuThuoc.denThang),
      ghiChu: nguoiPhuThuoc.ghiChu ?? '',
    });
  }, [nguoiPhuThuoc, reset]);

  // Gợi ý tháng kết thúc cho con: tháng cuối còn dưới 18 tuổi
  const [quanHe, ngaySinh, denThang] = watch(['quanHe', 'ngaySinh', 'denThang']);
  const thangGoiY =
    quanHe === EQUAN_HE_PHU_THUOC.CON && !denThang && isNgayHopLe(ngaySinh)
      ? thangCuoiDuoiTuoi(ngayHienThiSangIso(ngaySinh)!, TUOI_CON_PHU_THUOC)
      : null;

  const onSubmit = handleSubmit((values) => {
    luuNguoiPhuThuoc(
      {
        id: nguoiPhuThuocId,
        quanHe: values.quanHe,
        hoTen: values.hoTen.trim(),
        ngaySinh: ngayHienThiSangIso(values.ngaySinh),
        maSoThue: values.maSoThue || null,
        tuThang: thangHienThiSangIso(values.tuThang)!,
        denThang: thangHienThiSangIso(values.denThang),
        ghiChu: values.ghiChu.trim() || null,
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu người phụ thuộc' });
          navigation.goBack();
        },
      }
    );
  });

  const handleDelete = () => {
    if (!nguoiPhuThuoc) return;
    Alert.alert(
      'Xoá người phụ thuộc',
      `Xoá "${nguoiPhuThuoc.hoTen}"? Nếu chỉ thôi giảm trừ, hãy nhập tháng kết thúc để giữ đúng các tháng trước. Không thể hoàn tác.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: () =>
            xoaNguoiPhuThuoc(nguoiPhuThuoc.id, {
              onSuccess: () => {
                Toast.show({ type: 'success', text1: 'Đã xoá người phụ thuộc' });
                navigation.goBack();
              },
            }),
        },
      ]
    );
  };

  if (nguoiPhuThuocId && isLoading) return <LoadingScreen />;
  if (nguoiPhuThuocId && !nguoiPhuThuoc) {
    return <EmptyData message="Không tìm thấy người phụ thuộc" />;
  }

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
            name="quanHe"
            render={({ field }) => (
              <VStack space="xs">
                <Text size="sm" className="font-medium text-foreground">
                  Quan hệ
                </Text>
                <HStack className="flex-wrap gap-2">
                  {Object.values(EQUAN_HE_PHU_THUOC).map((item) => (
                    <Chip
                      key={item}
                      nhan={QUAN_HE_PHU_THUOC_LABEL[item]}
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
            name="hoTen"
            label="Họ tên"
            isRequired
            autoCapitalize="words"
            maxLength={100}
          />
          <FormInput
            control={control}
            name="ngaySinh"
            label="Ngày sinh"
            placeholder="DD/MM/YYYY"
            keyboardType="number-pad"
            maxLength={10}
            formatValue={formatNgayKhiGo}
          />
          <FormInput
            control={control}
            name="maSoThue"
            label="Mã số thuế"
            placeholder="10 hoặc 12 chữ số"
            keyboardType="number-pad"
            maxLength={12}
            formatValue={chiGiuSo}
            helperText="Người có CCCD dùng số CCCD làm mã số thuế"
          />

          <FormInput
            control={control}
            name="tuThang"
            label="Giảm trừ từ tháng"
            isRequired
            placeholder={MONTH_FORMAT}
            keyboardType="number-pad"
            maxLength={7}
            formatValue={formatThangKhiGo}
            helperText="Tháng phát sinh nghĩa vụ nuôi dưỡng, VD: tháng con sinh"
          />
          <VStack space="xs">
            <FormInput
              control={control}
              name="denThang"
              label="Đến tháng"
              placeholder={`${MONTH_FORMAT}, để trống nếu vẫn đang giảm trừ`}
              keyboardType="number-pad"
              maxLength={7}
              formatValue={formatThangKhiGo}
            />
            {!!thangGoiY && (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setValue('denThang', isoSangThangHienThi(thangGoiY), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                className="rounded-lg bg-primary/10 px-3 py-2 active:opacity-70"
              >
                <HStack className="items-center gap-2">
                  <Ionicon name="bulb-outline" size={18} color={theme.PRIMARY} />
                  <Text size="sm" className="flex-1 text-foreground">
                    Con dưới {TUOI_CON_PHU_THUOC} tuổi đến hết tháng{' '}
                    {isoSangThangHienThi(thangGoiY)}. Sau đó chỉ được giảm trừ nếu còn đi học hoặc
                    khuyết tật.{' '}
                    <Text size="sm" className="font-medium text-primary">
                      Điền {isoSangThangHienThi(thangGoiY)}
                    </Text>
                  </Text>
                </HStack>
              </Pressable>
            )}
          </VStack>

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
                    placeholder="VD: Đã đăng ký với công ty tháng 03/2026"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                </Textarea>
              )}
            />
          </FormControl>

          <Button className="mt-2 h-12" isDisabled={isBusy} onPress={() => onSubmit()}>
            {isSaving && <ButtonSpinner color={theme.WHITE} />}
            <ButtonText>Lưu</ButtonText>
          </Button>

          {!!nguoiPhuThuoc && (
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
