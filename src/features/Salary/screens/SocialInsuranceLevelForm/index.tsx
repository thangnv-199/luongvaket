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
import { Text } from 'src/components/ui/text';
import { Textarea, TextareaInput } from 'src/components/ui/textarea';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { MONTH_FORMAT } from 'src/constants';
import * as Yup from 'yup';
import {
  useGetDanhSachMucDong,
  useGetMucDong,
  useGetQuaTrinhDong,
  useLuuMucDong,
  useXoaMucDong,
} from '../../services';
import {
  formatKhoangThoiGian,
  formatThangKhiGo,
  formatTienKhiGo,
  isoSangThangHienThi,
  isThangHopLe,
  thangHienTaiIso,
  thangHienThiSangIso,
  tienSangSo,
} from '../../utils';

/** Giá trị form: tháng dạng MM/YYYY, số tiền dạng "10.000.000" */
interface IFormValues {
  tuThang: string;
  soTien: string;
  ghiChu: string;
}

/**
 * @screen
 * @description Thêm/sửa 1 mức lương đóng BHXH của 1 giai đoạn đóng (SQLite). Có mucDongId => sửa
 * (kèm nút xoá). Mở từ mục Mức lương đóng ở form sửa quá trình đóng
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function SocialInsuranceLevelForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'SocialInsuranceLevelForm'>();
  const { quaTrinhDongId, mucDongId } = params;

  const { data: quaTrinh, isLoading: isLoadingQuaTrinh } = useGetQuaTrinhDong({
    params: quaTrinhDongId,
  });
  const { data: mucDong, isLoading: isLoadingMucDong } = useGetMucDong({ params: mucDongId });
  const { data: dsMucDong } = useGetDanhSachMucDong();
  const { mutate: luuMucDong, isPending: isSaving } = useLuuMucDong();
  const { mutate: xoaMucDong, isPending: isDeleting } = useXoaMucDong();

  // Các mức đóng khác của giai đoạn này (để kiểm tra trùng tháng)
  const dsMucDongKhac = useMemo(
    () =>
      dsMucDong?.filter(
        (item) => item.quaTrinhDongId === quaTrinhDongId && item.id !== mucDongId
      ) ?? [],
    [dsMucDong, quaTrinhDongId, mucDongId]
  );

  // Schema phụ thuộc thời gian của giai đoạn: tháng áp dụng phải nằm trong khoảng đó
  const validationSchema: Yup.ObjectSchema<IFormValues> = useMemo(() => {
    const tuIso = quaTrinh?.batDau ?? '';
    const denIso = quaTrinh?.ketThuc ?? thangHienTaiIso();
    return Yup.object({
      tuThang: Yup.string()
        .required('Vui lòng nhập tháng áp dụng')
        .test('thang-hop-le', `Tháng không hợp lệ (${MONTH_FORMAT})`, (v) => isThangHopLe(v))
        .test(
          'trong-giai-doan',
          `Phải trong thời gian đóng (${isoSangThangHienThi(tuIso)} – ${isoSangThangHienThi(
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
          'Đã có mức đóng áp dụng từ tháng này',
          (v) =>
            !isThangHopLe(v) ||
            !dsMucDongKhac.some((item) => item.tuThang === thangHienThiSangIso(v))
        ),
      soTien: Yup.string()
        .required('Vui lòng nhập số tiền')
        .test('lon-hon-0', 'Số tiền phải lớn hơn 0', (v) => tienSangSo(v) > 0),
      ghiChu: Yup.string().defined(),
    });
  }, [quaTrinh, dsMucDongKhac]);

  const { control, handleSubmit, reset } = useForm<IFormValues>({
    defaultValues: { tuThang: '', soTien: '', ghiChu: '' },
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });

  // Sửa: đổ dữ liệu đã lưu. Thêm mức đầu tiên => gợi ý tháng bắt đầu giai đoạn
  useEffect(() => {
    if (mucDongId) {
      if (!mucDong) return;
      reset({
        tuThang: isoSangThangHienThi(mucDong.tuThang),
        soTien: formatTienKhiGo(String(mucDong.soTien)),
        ghiChu: mucDong.ghiChu ?? '',
      });
      return;
    }
    if (!quaTrinh || !dsMucDong) return;
    const coMucDong = dsMucDong.some((item) => item.quaTrinhDongId === quaTrinhDongId);
    reset({
      tuThang: coMucDong ? '' : isoSangThangHienThi(quaTrinh.batDau),
      soTien: '',
      ghiChu: '',
    });
  }, [mucDongId, mucDong, quaTrinh, quaTrinhDongId, dsMucDong, reset]);

  const onSubmit = handleSubmit((values) => {
    luuMucDong(
      {
        id: mucDongId,
        quaTrinhDongId,
        tuThang: thangHienThiSangIso(values.tuThang)!,
        soTien: tienSangSo(values.soTien),
        ghiChu: values.ghiChu.trim() || null,
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu mức đóng' });
          navigation.goBack();
        },
      }
    );
  });

  const handleDelete = () => {
    if (!mucDong) return;
    Alert.alert(
      'Xoá mức đóng',
      `Xoá mức đóng từ ${isoSangThangHienThi(mucDong.tuThang)}? Không thể hoàn tác.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: () =>
            xoaMucDong(mucDong.id, {
              onSuccess: () => {
                Toast.show({ type: 'success', text1: 'Đã xoá mức đóng' });
                navigation.goBack();
              },
            }),
        },
      ]
    );
  };

  if (isLoadingQuaTrinh || (mucDongId && isLoadingMucDong)) return <LoadingScreen />;
  if (!quaTrinh || (mucDongId && !mucDong)) {
    return <EmptyData message="Không tìm thấy mức đóng" />;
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
            {quaTrinh.donVi} · {formatKhoangThoiGian(quaTrinh)}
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
            label="Mức lương đóng BHXH (VNĐ/tháng)"
            isRequired
            placeholder="VD: 10.000.000"
            keyboardType="number-pad"
            formatValue={formatTienKhiGo}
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
                    placeholder="VD: điều chỉnh theo lương tối thiểu vùng"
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

          {!!mucDong && (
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
