import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import EmptyData from 'src/components/EmptyData';
import { Ionicon } from 'src/components/Icons';
import { Pressable } from 'src/components/ui/pressable';
import FormInput from 'src/components/FormInput';
import LoadingScreen from 'src/components/LoadingScreen';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from 'src/components/ui/form-control';
import { Text } from 'src/components/ui/text';
import { Textarea, TextareaInput } from 'src/components/ui/textarea';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { MONTH_FORMAT, SCREENS_NAME } from 'src/constants';
import * as Yup from 'yup';
import {
  useGetDanhSachMucLuong,
  useGetMucLuong,
  useGetNoiLamViec,
  useLuuMucLuong,
  useXoaMucLuong,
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

/** Giá trị form: tháng dạng MM/YYYY, số tiền dạng "25.000.000" */
interface IFormValues {
  tuThang: string;
  soTien: string;
  ghiChu: string;
}

/**
 * @screen
 * @description Thêm/sửa 1 mức lương của 1 vị trí (SQLite). Có mucLuongId => sửa (kèm nút xoá).
 * Mở từ mục Lương ở form sửa nơi làm việc
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function SalaryForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'SalaryForm'>();
  const { noiLamViecId, mucLuongId } = params;

  const { data: noiLamViec, isLoading: isLoadingViTri } = useGetNoiLamViec({
    params: noiLamViecId,
  });
  const { data: mucLuong, isLoading: isLoadingLuong } = useGetMucLuong({ params: mucLuongId });
  const { data: dsLuong } = useGetDanhSachMucLuong();
  const { mutate: luuMucLuong, isPending: isSaving } = useLuuMucLuong();
  const { mutate: xoaMucLuong, isPending: isDeleting } = useXoaMucLuong();

  // Các mức lương khác của vị trí này (để kiểm tra trùng tháng), mới nhất trước
  const dsLuongKhac = useMemo(
    () =>
      dsLuong?.filter((item) => item.noiLamViecId === noiLamViecId && item.id !== mucLuongId) ?? [],
    [dsLuong, noiLamViecId, mucLuongId]
  );

  // Schema phụ thuộc thời gian làm ở vị trí: tháng áp dụng phải nằm trong khoảng đó
  const validationSchema: Yup.ObjectSchema<IFormValues> = useMemo(() => {
    const tuIso = noiLamViec?.batDau ?? '';
    const denIso = noiLamViec?.ketThuc ?? thangHienTaiIso();
    return Yup.object({
      tuThang: Yup.string()
        .required('Vui lòng nhập tháng áp dụng')
        .test('thang-hop-le', `Tháng không hợp lệ (${MONTH_FORMAT})`, (v) => isThangHopLe(v))
        .test(
          'trong-thoi-gian-lam',
          `Phải trong thời gian làm (${isoSangThangHienThi(tuIso)} – ${isoSangThangHienThi(
            denIso
          )})`,
          (v) => {
            if (!isThangHopLe(v)) return true;
            const iso = thangHienThiSangIso(v)!;
            return iso >= tuIso && iso <= denIso;
          }
        )
        .test(
          'khong-trung',
          'Đã có mức lương áp dụng từ tháng này',
          (v) =>
            !isThangHopLe(v) || !dsLuongKhac.some((item) => item.tuThang === thangHienThiSangIso(v))
        ),
      soTien: Yup.string()
        .required('Vui lòng nhập số tiền')
        .test('lon-hon-0', 'Số tiền phải lớn hơn 0', (v) => tienSangSo(v) > 0),
      ghiChu: Yup.string().defined(),
    });
  }, [noiLamViec, dsLuongKhac]);

  const { control, handleSubmit, reset, getValues } = useForm<IFormValues>({
    defaultValues: { tuThang: '', soTien: '', ghiChu: '' },
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });

  // Sửa: đổ dữ liệu đã lưu. Thêm: mức đầu tiên => gợi ý tháng bắt đầu làm
  useEffect(() => {
    if (mucLuongId) {
      if (!mucLuong) return;
      reset({
        tuThang: isoSangThangHienThi(mucLuong.tuThang),
        soTien: formatTienKhiGo(String(mucLuong.soTien)),
        ghiChu: mucLuong.ghiChu ?? '',
      });
      return;
    }
    if (!noiLamViec || !dsLuong) return;
    const ganNhat = dsLuong.find((item) => item.noiLamViecId === noiLamViecId);
    reset({
      tuThang: ganNhat ? '' : isoSangThangHienThi(noiLamViec.batDau),
      soTien: '',
      ghiChu: '',
    });
  }, [mucLuongId, mucLuong, noiLamViec, noiLamViecId, dsLuong, reset]);

  const onSubmit = handleSubmit((values) => {
    luuMucLuong(
      {
        id: mucLuongId,
        noiLamViecId,
        tuThang: thangHienThiSangIso(values.tuThang)!,
        soTien: tienSangSo(values.soTien),
        ghiChu: values.ghiChu.trim() || null,
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu mức lương' });
          navigation.goBack();
        },
      }
    );
  });

  const handleDelete = () => {
    if (!mucLuong) return;
    Alert.alert(
      'Xoá mức lương',
      `Xoá mức lương từ ${isoSangThangHienThi(mucLuong.tuThang)}? Không thể hoàn tác.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: () =>
            xoaMucLuong(mucLuong.id, {
              onSuccess: () => {
                Toast.show({ type: 'success', text1: 'Đã xoá mức lương' });
                navigation.goBack();
              },
            }),
        },
      ]
    );
  };

  if (isLoadingViTri || (mucLuongId && isLoadingLuong)) return <LoadingScreen />;
  if (!noiLamViec || (mucLuongId && !mucLuong)) {
    return <EmptyData message="Không tìm thấy mức lương" />;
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
          <Text className="text-muted-foreground">
            {noiLamViec.chucDanh} · {noiLamViec.tenCongTy}
          </Text>

          <FormInput
            control={control}
            name="tuThang"
            label="Áp dụng từ tháng"
            isRequired
            placeholder={MONTH_FORMAT}
            keyboardType="number-pad"
            maxLength={7}
            formatValue={formatThangKhiGo}
          />

          <FormInput
            control={control}
            name="soTien"
            label="Lương thực nhận (VNĐ/tháng)"
            isRequired
            placeholder="VD: 25.000.000"
            keyboardType="number-pad"
            formatValue={formatTienKhiGo}
            helperText="Lương net: số tiền thực nhận hằng tháng sau khi đã trừ BHXH, BHYT, BHTN và thuế TNCN"
          />
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate(SCREENS_NAME.SALARY_CALCULATOR, {
                gross: tienSangSo(getValues('soTien')) || undefined,
              })
            }
            className="-mt-2 flex-row items-center gap-1 self-start active:opacity-60"
          >
            <Ionicon name="calculator-outline" size={16} color={theme.PRIMARY} />
            <Text size="sm" className="font-medium text-primary">
              Chỉ biết lương gross? Quy đổi sang net
            </Text>
          </Pressable>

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
                    placeholder="VD: Tăng lương sau review"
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

          {!!mucLuong && (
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
