import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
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
import { DATE_FORMAT } from 'src/constants';
import {
  formatNgayKhiGo,
  isNgayHopLe,
  isoSangNgayHienThi,
  ngayHienThiSangIso,
} from 'src/features/Account/utils';
import { formatTienKhiGo, tienSangSo } from 'src/features/Work/utils';
import * as Yup from 'yup';
import useGiaVang from '../../hooks/useGiaVang';
import {
  DON_VI_VANG_LABEL,
  DS_LOAI_VANG,
  EDON_VI_VANG,
  ELOAI_GIAO_DICH,
  ELOAI_TAI_SAN,
  ELOAI_VANG,
  LOAI_GIAO_DICH_LABEL,
  SO_CHI_MOI_DON_VI,
  useGetDanhSachGiaoDich,
  useGetGiaoDich,
  useLuuGiaoDich,
  useXoaGiaoDich,
} from '../../services';
import {
  formatSoChi,
  formatSoLuongKhiGo,
  formatTien,
  lamTronSoLuong,
  sangChi,
  soLuongBanVuot,
  soLuongSangSo,
} from '../../utils/gold';

/** Giá trị form: số lượng + đơn giá theo đơn vị đang chọn, ngày DD/MM/YYYY */
interface IFormValues {
  loaiGiaoDich: ELOAI_GIAO_DICH;
  maSanPham: ELOAI_VANG;
  donVi: EDON_VI_VANG;
  soLuong: string;
  donGia: string;
  phi: string;
  ngay: string;
  noiGiaoDich: string;
  ghiChu: string;
}

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  loaiGiaoDich: Yup.mixed<ELOAI_GIAO_DICH>().oneOf(Object.values(ELOAI_GIAO_DICH)).required(),
  maSanPham: Yup.mixed<ELOAI_VANG>().oneOf(Object.values(ELOAI_VANG)).required(),
  donVi: Yup.mixed<EDON_VI_VANG>().oneOf(Object.values(EDON_VI_VANG)).required(),
  soLuong: Yup.string()
    .required('Vui lòng nhập số lượng')
    .test('lon-hon-0', 'Số lượng phải lớn hơn 0', (v) => soLuongSangSo(v) > 0),
  donGia: Yup.string()
    .required('Vui lòng nhập đơn giá')
    .test('lon-hon-0', 'Đơn giá phải lớn hơn 0', (v) => tienSangSo(v) > 0),
  phi: Yup.string().defined(),
  ngay: Yup.string()
    .required('Vui lòng nhập ngày giao dịch')
    .test('ngay-hop-le', 'Ngày không hợp lệ (DD/MM/YYYY)', (v) => isNgayHopLe(v))
    .test(
      'khong-tuong-lai',
      'Ngày giao dịch không được ở tương lai',
      (v) => !isNgayHopLe(v) || ngayHienThiSangIso(v)! <= moment().format('YYYY-MM-DD')
    ),
  noiGiaoDich: Yup.string().defined().max(100, 'Tối đa 100 ký tự'),
  ghiChu: Yup.string().defined(),
});

/** Chip chọn 1 giá trị */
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

/** Số lượng (chỉ) => chuỗi nhập theo đơn vị: 2.5 chỉ, lượng => "0,25" */
const soLuongSangChuoi = (soChi: number, donVi: EDON_VI_VANG) =>
  String(lamTronSoLuong(soChi / SO_CHI_MOI_DON_VI[donVi])).replace('.', ',');

/** Đơn giá theo chỉ => chuỗi nhập theo đơn vị */
const donGiaSangChuoi = (giaChi: number, donVi: EDON_VI_VANG) =>
  formatTienKhiGo(String(Math.round(giaChi * SO_CHI_MOI_DON_VI[donVi])));

/**
 * @screen
 * @description Thêm/sửa 1 giao dịch mua/bán vàng (SQLite): loại giao dịch, loại vàng, số lượng +
 * đơn giá theo chỉ/lượng/gram (lưu theo chỉ), phí, ngày, nơi giao dịch, ghi chú. Gợi ý đơn giá từ giá
 * hôm nay (mua: giá bán ra, bán: giá mua vào). Chặn bán vượt số đang giữ tính theo thứ tự ngày.
 * Có giaoDichId => sửa (kèm nút xoá)
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function GoldTransactionForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'GoldTransactionForm'>();
  const giaoDichId = params?.giaoDichId;

  const { data: giaoDich, isLoading } = useGetGiaoDich({ params: giaoDichId });
  const { data: dsGiaoDich } = useGetDanhSachGiaoDich();
  const { giaTheoMa } = useGiaVang();
  const { mutate: luuGiaoDich, isPending: isSaving } = useLuuGiaoDich();
  const { mutate: xoaGiaoDich, isPending: isDeleting } = useXoaGiaoDich();

  const { control, handleSubmit, reset, watch, setValue, getValues, setError } =
    useForm<IFormValues>({
      defaultValues: {
        loaiGiaoDich: params?.loaiGiaoDich ?? ELOAI_GIAO_DICH.MUA,
        maSanPham: params?.maSanPham ?? ELOAI_VANG.NHAN_9999,
        donVi: EDON_VI_VANG.CHI,
        soLuong: '',
        donGia: '',
        phi: '',
        ngay: moment().format(DATE_FORMAT),
        noiGiaoDich: '',
        ghiChu: '',
      },
      resolver: yupResolver(validationSchema),
      mode: 'onTouched',
    });

  useEffect(() => {
    if (!giaoDich) return;
    reset({
      loaiGiaoDich: giaoDich.loaiGiaoDich,
      maSanPham: giaoDich.maSanPham as ELOAI_VANG,
      donVi: EDON_VI_VANG.CHI,
      soLuong: soLuongSangChuoi(giaoDich.soLuong, EDON_VI_VANG.CHI),
      donGia: donGiaSangChuoi(giaoDich.donGia, EDON_VI_VANG.CHI),
      phi: giaoDich.phi ? formatTienKhiGo(String(giaoDich.phi)) : '',
      ngay: isoSangNgayHienThi(giaoDich.ngay),
      noiGiaoDich: giaoDich.noiGiaoDich ?? '',
      ghiChu: giaoDich.ghiChu ?? '',
    });
  }, [giaoDich, reset]);

  const [loaiGiaoDich, maSanPham, donVi, soLuong, donGia, phi] = watch([
    'loaiGiaoDich',
    'maSanPham',
    'donVi',
    'soLuong',
    'donGia',
    'phi',
  ]);
  const laMua = loaiGiaoDich === ELOAI_GIAO_DICH.MUA;
  const nhanDonVi = DON_VI_VANG_LABEL[donVi];

  // Gợi ý đơn giá hôm nay: mua theo giá tiệm bán ra, bán theo giá tiệm mua vào
  const gia = giaTheoMa[maSanPham];
  const giaGoiYChi = gia ? (laMua ? gia.giaBanRa : gia.giaMuaVao) : null;
  const giaGoiY = giaGoiYChi ? Math.round(giaGoiYChi * SO_CHI_MOI_DON_VI[donVi]) : null;
  const tienHang = soLuongSangSo(soLuong) * tienSangSo(donGia);
  const thanhTien = tienHang + (laMua ? tienSangSo(phi) : -tienSangSo(phi));

  // Đang giữ của loại vàng đang chọn (không tính giao dịch đang sửa), để nhắc khi bán
  const dsKhac = (dsGiaoDich ?? []).filter((item) => item.id !== giaoDichId);
  const dangGiu = dsKhac
    .filter((item) => item.maSanPham === maSanPham)
    .reduce(
      (tong, item) =>
        tong + (item.loaiGiaoDich === ELOAI_GIAO_DICH.MUA ? item.soLuong : -item.soLuong),
      0
    );

  /** Đổi đơn vị: quy đổi luôn số lượng + đơn giá đang nhập để giữ nguyên ý nghĩa */
  const doiDonVi = (moi: EDON_VI_VANG) => {
    const cu = getValues('donVi');
    if (moi === cu) return;
    const soChi = sangChi(soLuongSangSo(getValues('soLuong')), cu);
    const giaChi = tienSangSo(getValues('donGia')) / SO_CHI_MOI_DON_VI[cu];
    setValue('donVi', moi);
    if (soChi) setValue('soLuong', soLuongSangChuoi(soChi, moi));
    if (giaChi) setValue('donGia', donGiaSangChuoi(giaChi, moi));
  };

  const onSubmit = handleSubmit((values) => {
    const soLuongChi = sangChi(soLuongSangSo(values.soLuong), values.donVi);
    const donGiaChi = Math.round(tienSangSo(values.donGia) / SO_CHI_MOI_DON_VI[values.donVi]);
    const payload = {
      id: giaoDichId,
      loaiTaiSan: ELOAI_TAI_SAN.VANG,
      maSanPham: values.maSanPham,
      loaiGiaoDich: values.loaiGiaoDich,
      soLuong: soLuongChi,
      donGia: donGiaChi,
      phi: tienSangSo(values.phi),
      ngay: ngayHienThiSangIso(values.ngay)!,
      noiGiaoDich: values.noiGiaoDich.trim() || null,
      ghiChu: values.ghiChu.trim() || null,
    };

    // Sau khi lưu, không lúc nào được bán vượt số đang giữ (kể cả khi sửa/giảm 1 lần mua cũ).
    // Đổi loại vàng thì kiểm tra cả loại cũ
    const dsSau = [...dsKhac, { ...payload, id: giaoDichId ?? Number.MAX_SAFE_INTEGER }];
    const dsMa = new Set([values.maSanPham, giaoDich?.maSanPham].filter(Boolean) as string[]);
    for (const ma of dsMa) {
      const vuot = soLuongBanVuot(dsSau, ma);
      if (vuot > 0) {
        setError('soLuong', {
          message: `Bán vượt số đang giữ ${formatSoChi(vuot)} (tính theo ngày giao dịch)`,
        });
        return;
      }
    }

    luuGiaoDich(payload, {
      onSuccess: () => {
        Toast.show({ type: 'success', text1: 'Đã lưu giao dịch' });
        navigation.goBack();
      },
    });
  });

  const handleDelete = () => {
    if (!giaoDich) return;
    const dsSau = dsKhac;
    if (soLuongBanVuot(dsSau, giaoDich.maSanPham) > 0) {
      Alert.alert(
        'Không xoá được',
        'Xoá lần mua này sẽ làm các lần bán sau đó vượt số vàng đang giữ. Hãy xoá hoặc sửa lần bán trước.'
      );
      return;
    }
    Alert.alert(
      'Xoá giao dịch',
      `Xoá lần ${LOAI_GIAO_DICH_LABEL[giaoDich.loaiGiaoDich].toLowerCase()} ${formatSoChi(
        giaoDich.soLuong
      )} ngày ${isoSangNgayHienThi(giaoDich.ngay)}? Không thể hoàn tác.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: () =>
            xoaGiaoDich(giaoDich.id, {
              onSuccess: () => {
                Toast.show({ type: 'success', text1: 'Đã xoá giao dịch' });
                navigation.goBack();
              },
            }),
        },
      ]
    );
  };

  if (giaoDichId && isLoading) return <LoadingScreen />;
  if (giaoDichId && !giaoDich) return <EmptyData message="Không tìm thấy giao dịch" />;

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
            name="loaiGiaoDich"
            render={({ field }) => (
              <HStack className="gap-2">
                {Object.values(ELOAI_GIAO_DICH).map((item) => (
                  <Chip
                    key={item}
                    nhan={LOAI_GIAO_DICH_LABEL[item]}
                    selected={field.value === item}
                    onPress={() => field.onChange(item)}
                  />
                ))}
              </HStack>
            )}
          />

          <Controller
            control={control}
            name="maSanPham"
            render={({ field }) => (
              <VStack space="xs">
                <Text size="sm" className="font-medium text-foreground">
                  Loại vàng
                </Text>
                <HStack className="flex-wrap gap-2">
                  {DS_LOAI_VANG.map((item) => (
                    <Chip
                      key={item.ma}
                      nhan={item.tenNgan}
                      selected={field.value === item.ma}
                      onPress={() => field.onChange(item.ma)}
                    />
                  ))}
                </HStack>
                {!laMua && (
                  <Text size="xs" className="text-muted-foreground">
                    Đang giữ {formatSoChi(Math.max(dangGiu, 0))}
                  </Text>
                )}
              </VStack>
            )}
          />

          <VStack space="xs">
            <Text size="sm" className="font-medium text-foreground">
              Đơn vị
            </Text>
            <HStack className="gap-2">
              {Object.values(EDON_VI_VANG).map((item) => (
                <Chip
                  key={item}
                  nhan={DON_VI_VANG_LABEL[item]}
                  selected={donVi === item}
                  onPress={() => doiDonVi(item)}
                />
              ))}
            </HStack>
          </VStack>

          <FormInput
            control={control}
            name="soLuong"
            label={`Số lượng (${nhanDonVi})`}
            isRequired
            placeholder="VD: 2 hoặc 0,5"
            keyboardType="decimal-pad"
            formatValue={formatSoLuongKhiGo}
            helperText={
              donVi !== EDON_VI_VANG.CHI && soLuongSangSo(soLuong) > 0
                ? `= ${formatSoChi(sangChi(soLuongSangSo(soLuong), donVi))}`
                : '1 lượng (cây) = 10 chỉ, 1 chỉ = 3,75 gram'
            }
          />

          <VStack space="xs">
            <FormInput
              control={control}
              name="donGia"
              label={`Đơn giá (đồng/${nhanDonVi})`}
              isRequired
              keyboardType="number-pad"
              formatValue={formatTienKhiGo}
            />
            {!!giaGoiY && tienSangSo(donGia) !== giaGoiY && (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setValue('donGia', formatTienKhiGo(String(giaGoiY)), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                className="rounded-lg bg-primary/10 px-3 py-2 active:opacity-70"
              >
                <HStack className="items-center gap-2">
                  <Ionicon name="pricetag-outline" size={18} color={theme.PRIMARY} />
                  <Text size="sm" className="flex-1 text-foreground">
                    Giá {laMua ? 'tiệm bán ra' : 'tiệm mua vào'} hiện tại:{' '}
                    <Text size="sm" className="font-medium text-primary">
                      {formatTien(giaGoiY)}/{nhanDonVi}
                    </Text>
                  </Text>
                </HStack>
              </Pressable>
            )}
          </VStack>

          <FormInput
            control={control}
            name="phi"
            label="Phí (nếu có)"
            placeholder="VD: phí gia công, phí đổi"
            keyboardType="number-pad"
            formatValue={formatTienKhiGo}
          />

          <FormInput
            control={control}
            name="ngay"
            label="Ngày giao dịch"
            isRequired
            placeholder="DD/MM/YYYY"
            keyboardType="number-pad"
            maxLength={10}
            formatValue={formatNgayKhiGo}
          />

          <FormInput
            control={control}
            name="noiGiaoDich"
            label="Nơi giao dịch"
            placeholder="VD: PNJ Nguyễn Trãi, tiệm vàng Kim Thành"
            maxLength={100}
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
                    placeholder="VD: Mua làm của hồi môn"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                </Textarea>
              )}
            />
          </FormControl>

          {tienHang > 0 && (
            <HStack className="items-center justify-between rounded-xl bg-secondary px-4 py-3">
              <Text size="sm" className="text-muted-foreground">
                {laMua ? 'Tổng tiền trả' : 'Tổng tiền nhận'}
                {tienSangSo(phi) ? (laMua ? ' (gồm phí)' : ' (đã trừ phí)') : ''}
              </Text>
              <Text className="font-semibold">{formatTien(thanhTien)}</Text>
            </HStack>
          )}

          <Button className="mt-2 h-12" isDisabled={isBusy} onPress={() => onSubmit()}>
            {isSaving && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
            <ButtonText>Lưu</ButtonText>
          </Button>

          {!!giaoDich && (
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
