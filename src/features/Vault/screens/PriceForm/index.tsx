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
import { formatTienKhiGo, tienSangSo } from 'src/features/Salary/utils';
import * as Yup from 'yup';
import useCauHinh from '../../hooks/useCauHinh';
import useGiaTaiSan from '../../hooks/useGiaTaiSan';
import { ETIEN_TE, laySanPham, SO_LE_GIA_USDT, useNhapGiaTay } from '../../services';
import { donViGoc, formatSoLuongKhiGo, soLuongSangSo, soSangChuoiNhap } from '../../utils/common';
import { lamTronGiaUsdt } from '../../utils/crypto';

interface IFormValues {
  giaMuaVao: string;
  giaBanRa: string;
}

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  giaMuaVao: Yup.string()
    .required('Vui lòng nhập giá mua vào')
    // Chỉ kiểm tra khác 0: đọc kiểu đồng hay USDT đều ra số > 0 khi có chữ số khác 0
    .test('lon-hon-0', 'Giá phải lớn hơn 0', (v) => tienSangSo(v) > 0),
  giaBanRa: Yup.string().defined(),
});

/**
 * @screen
 * @description Nhập giá tay (theo tiền tệ / đơn vị gốc của loại tài sản) cho 1 sản phẩm không có giá
 * tự động (Vàng khác, Bạc khác) hoặc chưa lấy được giá. Giá mua vào dùng để định giá số đang giữ;
 * giá bán ra để gợi ý khi nhập lần mua. Tiền số (motGia): chỉ 1 giá USDT
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function PriceForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'AssetPriceForm'>();
  const cauHinh = useCauHinh(params.loaiTaiSan);
  const donVi = donViGoc(cauHinh, params.maSanPham);
  const laUsdt = cauHinh.tienTe === ETIEN_TE.USDT;
  const tenTien = laUsdt ? 'USDT' : 'đồng';
  const formatTienGo = (text: string) =>
    laUsdt ? formatSoLuongKhiGo(text, SO_LE_GIA_USDT) : formatTienKhiGo(text);
  const tienSo = (text: string) =>
    laUsdt ? lamTronGiaUsdt(soLuongSangSo(text)) : tienSangSo(text);
  const tienSangChuoi = (so: number) =>
    laUsdt ? soSangChuoiNhap(so, SO_LE_GIA_USDT) : formatTienKhiGo(String(Math.round(so)));
  const sanPham = laySanPham(cauHinh, params.maSanPham);
  const { giaTheoMa } = useGiaTaiSan(params.loaiTaiSan);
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
      giaMuaVao: tienSangChuoi(giaHienTai.giaMuaVao),
      giaBanRa: giaHienTai.giaBanRa ? tienSangChuoi(giaHienTai.giaBanRa) : '',
    });
    // Chỉ chạy khi có giá hiện tại (tienSangChuoi tạo lại mỗi lần render)
  }, [giaHienTai, reset]);

  const onSubmit = handleSubmit((values) => {
    nhapGiaTay(
      {
        loaiTaiSan: params.loaiTaiSan,
        maSanPham: params.maSanPham,
        giaMuaVao: tienSo(values.giaMuaVao),
        giaBanRa: cauHinh.motGia ? null : tienSo(values.giaBanRa) || null,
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
          <Text className="font-semibold">{sanPham?.ten ?? params.maSanPham}</Text>
          <FormInput
            control={control}
            name="giaMuaVao"
            label={
              cauHinh.motGia
                ? `Giá (${tenTien}/${donVi})`
                : `Giá tiệm mua vào (${tenTien}/${donVi})`
            }
            isRequired
            keyboardType={laUsdt ? 'decimal-pad' : 'number-pad'}
            formatValue={formatTienGo}
            helperText={
              cauHinh.motGia
                ? 'Dùng để tính giá trị đang giữ'
                : 'Số tiền tiệm trả nếu bạn bán: dùng để tính giá trị đang giữ'
            }
          />
          {!cauHinh.motGia && (
            <FormInput
              control={control}
              name="giaBanRa"
              label={`Giá tiệm bán ra (${tenTien}/${donVi})`}
              keyboardType={laUsdt ? 'decimal-pad' : 'number-pad'}
              formatValue={formatTienGo}
              helperText="Không bắt buộc: dùng để gợi ý đơn giá khi nhập lần mua"
            />
          )}
          {!!sanPham?.maNguon && (
            <Text size="xs" className="text-muted-foreground">
              {cauHinh.donViTheoSanPham ? 'Coin' : `Loại ${cauHinh.tenThuong}`} này có giá{' '}
              {cauHinh.tenNguonGia}: giá tự nhập sẽ được thay khi lấy được giá {cauHinh.tenNguonGia}{' '}
              mới.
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
