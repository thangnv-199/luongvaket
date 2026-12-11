import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import FormInput from 'src/components/FormInput';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { formatTienKhiGo, tienSangSo } from 'src/features/Work/utils';
import * as Yup from 'yup';
import useGiaVang from '../../hooks/useGiaVang';
import { ELOAI_TAI_SAN, LOAI_VANG_THEO_MA, useNhapGiaTay } from '../../services';

interface IFormValues {
  giaMuaVao: string;
  giaBanRa: string;
}

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  giaMuaVao: Yup.string()
    .required('Vui lòng nhập giá mua vào')
    .test('lon-hon-0', 'Giá phải lớn hơn 0', (v) => tienSangSo(v) > 0),
  giaBanRa: Yup.string().defined(),
});

/**
 * @screen
 * @description Nhập giá tay (đồng/chỉ) cho 1 loại vàng không có giá tự động (Vàng khác) hoặc chưa
 * lấy được giá. Giá mua vào dùng để định giá số đang giữ; giá bán ra để gợi ý khi nhập lần mua
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function GoldPriceForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'GoldPriceForm'>();
  const loai = LOAI_VANG_THEO_MA[params.maSanPham];
  const { giaTheoMa } = useGiaVang();
  const giaHienTai = giaTheoMa[params.maSanPham];
  const { mutate: nhapGiaTay, isPending } = useNhapGiaTay();

  const { control, handleSubmit, reset } = useForm<IFormValues>({
    defaultValues: { giaMuaVao: '', giaBanRa: '' },
    resolver: yupResolver(validationSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    if (!giaHienTai) return;
    reset({
      giaMuaVao: formatTienKhiGo(String(giaHienTai.giaMuaVao)),
      giaBanRa: giaHienTai.giaBanRa ? formatTienKhiGo(String(giaHienTai.giaBanRa)) : '',
    });
  }, [giaHienTai, reset]);

  const onSubmit = handleSubmit((values) => {
    nhapGiaTay(
      {
        loaiTaiSan: ELOAI_TAI_SAN.VANG,
        maSanPham: params.maSanPham,
        giaMuaVao: tienSangSo(values.giaMuaVao),
        giaBanRa: tienSangSo(values.giaBanRa) || null,
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: 'Đã lưu giá' });
          navigation.goBack();
        },
      }
    );
  });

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
          <Text className="font-semibold">{loai?.ten ?? params.maSanPham}</Text>
          <FormInput
            control={control}
            name="giaMuaVao"
            label="Giá tiệm mua vào (đồng/chỉ)"
            isRequired
            keyboardType="number-pad"
            formatValue={formatTienKhiGo}
            helperText="Số tiền tiệm trả nếu bạn bán: dùng để tính giá trị đang giữ"
          />
          <FormInput
            control={control}
            name="giaBanRa"
            label="Giá tiệm bán ra (đồng/chỉ)"
            keyboardType="number-pad"
            formatValue={formatTienKhiGo}
            helperText="Không bắt buộc: dùng để gợi ý đơn giá khi nhập lần mua"
          />
          {!!loai?.maPnj && (
            <Text size="xs" className="text-muted-foreground">
              Loại vàng này có giá PNJ: giá tự nhập sẽ được thay khi lấy được giá PNJ mới.
            </Text>
          )}
          <Button className="mt-2 h-12" isDisabled={isPending} onPress={() => onSubmit()}>
            {isPending && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
            <ButtonText>Lưu giá</ButtonText>
          </Button>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
