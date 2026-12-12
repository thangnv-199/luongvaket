import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useMemo } from 'react';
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
  ELOAI_THU_NHAP_KHAC,
  LOAI_THU_NHAP_CONG_TY,
  LOAI_THU_NHAP_KHAC_LABEL,
  LOAI_THU_NHAP_NGOAI_CONG_TY,
  useGetNoiLamViec,
  useGetThuNhapKhac,
  useLuuThuNhapKhac,
  useXoaThuNhapKhac,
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

/** Giá trị form: tháng dạng MM/YYYY, số tiền dạng "5.000.000" */
interface IFormValues {
  thang: string;
  soTien: string;
  loai: ELOAI_THU_NHAP_KHAC;
  ghiChu: string;
}

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  thang: Yup.string()
    .required('Vui lòng nhập tháng nhận')
    .test('thang-hop-le', `Tháng không hợp lệ (${MONTH_FORMAT})`, (v) => isThangHopLe(v)),
  soTien: Yup.string()
    .required('Vui lòng nhập số tiền')
    .test('lon-hon-0', 'Số tiền phải lớn hơn 0', (v) => tienSangSo(v) > 0),
  loai: Yup.mixed<ELOAI_THU_NHAP_KHAC>().oneOf(Object.values(ELOAI_THU_NHAP_KHAC)).required(),
  ghiChu: Yup.string().defined(),
});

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
 * @description Thêm/sửa 1 khoản thu nhập ngoài lương (SQLite): tháng nhận, số tiền thực nhận, loại,
 * ghi chú. Có thuNhapKhacId => sửa (kèm nút xoá). 2 kiểu theo noiLamViecId:
 * - Có: thưởng / lương tháng 13 / phụ cấp... của vị trí đó (mở từ form Nơi làm việc)
 * - Không: thu nhập ngoài công ty - làm thêm, cho thuê, đầu tư... (mở từ màn Thống kê thu nhập)
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function OtherIncomeForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'OtherIncomeForm'>();
  const thuNhapKhacId = params?.thuNhapKhacId;

  const { data: thuNhap, isLoading } = useGetThuNhapKhac({ params: thuNhapKhacId });
  const { mutate: luuThuNhapKhac, isPending: isSaving } = useLuuThuNhapKhac();
  const { mutate: xoaThuNhapKhac, isPending: isDeleting } = useXoaThuNhapKhac();

  // Sửa: theo khoản đã lưu; thêm: theo tham số mở màn
  const noiLamViecId = thuNhapKhacId ? thuNhap?.noiLamViecId ?? null : params?.noiLamViecId ?? null;
  const { data: noiLamViec } = useGetNoiLamViec({ params: noiLamViecId ?? undefined });

  // Loại chọn được theo kiểu; khoản cũ có loại ngoài danh sách vẫn giữ để không mất lựa chọn
  const dsLoai = useMemo(() => {
    const ds = noiLamViecId ? LOAI_THU_NHAP_CONG_TY : LOAI_THU_NHAP_NGOAI_CONG_TY;
    return thuNhap && !ds.includes(thuNhap.loai) ? [thuNhap.loai, ...ds] : ds;
  }, [noiLamViecId, thuNhap]);

  const { control, handleSubmit, reset } = useForm<IFormValues>({
    defaultValues: { thang: '', soTien: '', loai: dsLoai[0], ghiChu: '' },
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });

  // Sửa: đổ dữ liệu đã lưu. Thêm: tháng gợi ý (mặc định tháng này), loại đầu tiên của kiểu
  useEffect(() => {
    if (thuNhapKhacId) {
      if (!thuNhap) return;
      reset({
        thang: isoSangThangHienThi(thuNhap.thang),
        soTien: formatTienKhiGo(String(thuNhap.soTien)),
        loai: thuNhap.loai,
        ghiChu: thuNhap.ghiChu ?? '',
      });
      return;
    }
    reset({
      thang: isoSangThangHienThi(params?.thang ?? thangHienTaiIso()),
      soTien: '',
      loai: params?.noiLamViecId ? LOAI_THU_NHAP_CONG_TY[0] : LOAI_THU_NHAP_NGOAI_CONG_TY[0],
      ghiChu: '',
    });
  }, [thuNhapKhacId, thuNhap, params?.thang, params?.noiLamViecId, reset]);

  const onSubmit = handleSubmit((values) => {
    luuThuNhapKhac(
      {
        id: thuNhapKhacId,
        thang: thangHienThiSangIso(values.thang)!,
        soTien: tienSangSo(values.soTien),
        loai: values.loai,
        noiLamViecId,
        ghiChu: values.ghiChu.trim() || null,
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu thu nhập' });
          navigation.goBack();
        },
      }
    );
  });

  const handleDelete = () => {
    if (!thuNhap) return;
    Alert.alert(
      'Xoá thu nhập',
      `Xoá ${LOAI_THU_NHAP_KHAC_LABEL[thuNhap.loai].toLowerCase()} tháng ${isoSangThangHienThi(
        thuNhap.thang
      )}? Không thể hoàn tác.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: () =>
            xoaThuNhapKhac(thuNhap.id, {
              onSuccess: () => {
                Toast.show({ type: 'success', text1: 'Đã xoá thu nhập' });
                navigation.goBack();
              },
            }),
        },
      ]
    );
  };

  if (thuNhapKhacId && isLoading) return <LoadingScreen />;
  if (thuNhapKhacId && !thuNhap) return <EmptyData message="Không tìm thấy thu nhập" />;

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
          <Text className="text-muted-foreground">
            {noiLamViec
              ? `${noiLamViec.chucDanh} · ${noiLamViec.tenCongTy}`
              : 'Thu nhập ngoài công ty: làm thêm, cho thuê, đầu tư...'}
          </Text>

          <Controller
            control={control}
            name="loai"
            render={({ field }) => (
              <VStack space="xs">
                <Text size="sm" className="font-medium text-foreground">
                  Loại thu nhập
                </Text>
                <HStack className="flex-wrap gap-2">
                  {dsLoai.map((loai) => (
                    <Chip
                      key={loai}
                      nhan={LOAI_THU_NHAP_KHAC_LABEL[loai]}
                      selected={field.value === loai}
                      onPress={() => field.onChange(loai)}
                    />
                  ))}
                </HStack>
              </VStack>
            )}
          />

          <FormInput
            control={control}
            name="thang"
            label="Tháng nhận"
            isRequired
            placeholder={MONTH_FORMAT}
            keyboardType="number-pad"
            maxLength={7}
            formatValue={formatThangKhiGo}
          />

          <FormInput
            control={control}
            name="soTien"
            label="Số tiền thực nhận (VNĐ)"
            isRequired
            placeholder="VD: 5.000.000"
            keyboardType="number-pad"
            formatValue={formatTienKhiGo}
            helperText="Số tiền net: thực nhận sau khi đã trừ thuế TNCN (nếu có)"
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
                    placeholder={
                      noiLamViecId ? 'VD: Thưởng dự án Q3' : 'VD: Dự án freelance cho khách A'
                    }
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

          {!!thuNhap && (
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
