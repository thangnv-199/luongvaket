import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import FormInput from 'src/components/FormInput';
import LoadingScreen from 'src/components/LoadingScreen';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { PATTERNS } from 'src/constants';
import * as Yup from 'yup';
import {
  EGIOI_TINH,
  GIOI_TINH_LABEL,
  useGetThongTinCaNhan,
  useLuuThongTinCaNhan,
} from '../../services';
import { formatNgayKhiGo, isNgayHopLe, isoSangNgayHienThi, ngayHienThiSangIso } from '../../utils';

/** Giá trị form: mọi trường là chuỗi (rỗng = chưa nhập), ngày sinh dạng DD/MM/YYYY */
interface IFormValues {
  hoTen: string;
  bietDanh: string;
  ngaySinh: string;
  gioiTinh: EGIOI_TINH | '';
  soDienThoai: string;
  email: string;
  diaChi: string;
  ngheNghiep: string;
  noiLamViec: string;
  maSoThue: string;
  soCccd: string;
}

const DEFAULT_VALUES: IFormValues = {
  hoTen: '',
  bietDanh: '',
  ngaySinh: '',
  gioiTinh: '',
  soDienThoai: '',
  email: '',
  diaChi: '',
  ngheNghiep: '',
  noiLamViec: '',
  maSoThue: '',
  soCccd: '',
};

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  hoTen: Yup.string().trim().required('Vui lòng nhập họ tên'),
  bietDanh: Yup.string().defined(),
  ngaySinh: Yup.string()
    .defined()
    .test('ngay-hop-le', 'Ngày không hợp lệ (DD/MM/YYYY)', (v) => !v || isNgayHopLe(v))
    .test(
      'khong-tuong-lai',
      'Ngày sinh không được ở tương lai',
      (v) => !v || !isNgayHopLe(v) || ngayHienThiSangIso(v)! <= new Date().toISOString()
    ),
  gioiTinh: Yup.mixed<EGIOI_TINH | ''>().defined(),
  soDienThoai: Yup.string()
    .defined()
    .test('sdt', 'Số điện thoại không hợp lệ', (v) => !v || PATTERNS.PHONE.test(v)),
  email: Yup.string().trim().defined().email('Email không hợp lệ'),
  diaChi: Yup.string().defined(),
  ngheNghiep: Yup.string().defined(),
  noiLamViec: Yup.string().defined(),
  maSoThue: Yup.string()
    .defined()
    .test('mst', 'Mã số thuế gồm 10 hoặc 12 chữ số', (v) => !v || PATTERNS.MA_SO_THUE.test(v)),
  soCccd: Yup.string()
    .defined()
    .test('cccd', 'Số CCCD gồm 12 chữ số', (v) => !v || PATTERNS.CCCD.test(v)),
});

/** Chỉ giữ chữ số (CCCD, mã số thuế) */
const chiGiuSo = (text: string) => text.replace(/\D/g, '');

/** Chuỗi rỗng => null khi lưu */
const rongThanhNull = (value: string) => value.trim() || null;

/**
 * @screen
 * @description Form thông tin cá nhân (lưu SQLite trên máy). Mở từ menu ở tab Tài khoản
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function PersonalInfo() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();

  const { data: thongTin, isLoading } = useGetThongTinCaNhan();
  const { mutate: luuThongTin, isPending } = useLuuThongTinCaNhan();

  const { control, handleSubmit, reset } = useForm<IFormValues>({
    defaultValues: DEFAULT_VALUES,
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });

  // Đổ dữ liệu đã lưu vào form
  useEffect(() => {
    if (!thongTin) return;
    reset({
      hoTen: thongTin.hoTen,
      bietDanh: thongTin.bietDanh ?? '',
      ngaySinh: isoSangNgayHienThi(thongTin.ngaySinh),
      gioiTinh: thongTin.gioiTinh ?? '',
      soDienThoai: thongTin.soDienThoai ?? '',
      email: thongTin.email ?? '',
      diaChi: thongTin.diaChi ?? '',
      ngheNghiep: thongTin.ngheNghiep ?? '',
      noiLamViec: thongTin.noiLamViec ?? '',
      maSoThue: thongTin.maSoThue ?? '',
      soCccd: thongTin.soCccd ?? '',
    });
  }, [thongTin, reset]);

  const onSubmit = handleSubmit((values) => {
    luuThongTin(
      {
        hoTen: values.hoTen.trim(),
        bietDanh: rongThanhNull(values.bietDanh),
        ngaySinh: ngayHienThiSangIso(values.ngaySinh),
        gioiTinh: values.gioiTinh || null,
        soDienThoai: rongThanhNull(values.soDienThoai),
        email: rongThanhNull(values.email),
        diaChi: rongThanhNull(values.diaChi),
        ngheNghiep: rongThanhNull(values.ngheNghiep),
        noiLamViec: rongThanhNull(values.noiLamViec),
        maSoThue: rongThanhNull(values.maSoThue),
        soCccd: rongThanhNull(values.soCccd),
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu thông tin' });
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
          <Text className="font-semibold text-muted-foreground">Cơ bản</Text>
          <FormInput
            control={control}
            name="hoTen"
            label="Họ tên"
            isRequired
            autoCapitalize="words"
          />
          <FormInput
            control={control}
            name="bietDanh"
            label="Biệt danh"
            placeholder="Tên hiển thị trong app"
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

          <Controller
            control={control}
            name="gioiTinh"
            render={({ field }) => (
              <VStack space="xs">
                <Text size="sm" className="font-medium text-foreground">
                  Giới tính
                </Text>
                <HStack className="gap-2">
                  {Object.values(EGIOI_TINH).map((gioiTinh) => {
                    const selected = field.value === gioiTinh;
                    return (
                      <Pressable
                        key={gioiTinh}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        // Bấm lại lựa chọn đang chọn => bỏ chọn
                        onPress={() => field.onChange(selected ? '' : gioiTinh)}
                        className={`flex-1 items-center rounded-lg border py-2.5 ${
                          selected ? 'border-primary bg-primary/10' : 'border-border'
                        }`}
                      >
                        <Text className={selected ? 'font-medium text-primary' : 'text-foreground'}>
                          {GIOI_TINH_LABEL[gioiTinh]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </HStack>
                <Text size="xs" className="text-muted-foreground">
                  Dùng để ước tính tuổi nghỉ hưu và lương hưu
                </Text>
              </VStack>
            )}
          />

          <Text className="mt-2 font-semibold text-muted-foreground">Liên hệ</Text>
          <FormInput
            control={control}
            name="soDienThoai"
            label="Số điện thoại"
            keyboardType="phone-pad"
          />
          <FormInput
            control={control}
            name="email"
            label="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <FormInput control={control} name="diaChi" label="Địa chỉ" />

          <Text className="mt-2 font-semibold text-muted-foreground">Công việc</Text>
          <FormInput control={control} name="ngheNghiep" label="Nghề nghiệp" />
          <FormInput control={control} name="noiLamViec" label="Nơi làm việc" />

          <Text className="mt-2 font-semibold text-muted-foreground">Giấy tờ</Text>
          <FormInput
            control={control}
            name="soCccd"
            label="Số CCCD"
            placeholder="12 chữ số"
            keyboardType="number-pad"
            maxLength={12}
            formatValue={chiGiuSo}
          />
          <FormInput
            control={control}
            name="maSoThue"
            label="Mã số thuế cá nhân"
            placeholder="10 hoặc 12 chữ số"
            keyboardType="number-pad"
            maxLength={12}
            formatValue={chiGiuSo}
            helperText="Từ 01/07/2025 số CCCD được dùng làm mã số thuế"
          />

          <Button className="mt-2 h-12" isDisabled={isPending} onPress={() => onSubmit()}>
            {isPending && <ButtonSpinner color={theme.WHITE} />}
            <ButtonText>Lưu</ButtonText>
          </Button>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
