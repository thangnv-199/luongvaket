import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import { useEffect, useMemo, useState } from 'react';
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
import { formatTienKhiGo, tienSangSo } from 'src/features/Salary/utils';
import * as Yup from 'yup';
import CoinAutocomplete from '../../components/CoinAutocomplete';
import useCauHinh from '../../hooks/useCauHinh';
import useGiaTaiSan from '../../hooks/useGiaTaiSan';
import {
  CAU_HINH_DAU_TU,
  ELOAI_GIAO_DICH,
  ETIEN_TE,
  LOAI_GIAO_DICH_LABEL,
  SO_LE_GIA_USDT,
  useGetDanhSachGiaoDich,
  useGetGiaoDich,
  useLuuGiaoDich,
  useXoaGiaoDich,
} from '../../services';
import {
  donViGoc,
  formatGia,
  formatSoLuong,
  formatSoLuongKhiGo,
  formatTien,
  kyHieuTien,
  sangDonViGoc,
  soLuongBanVuot,
  soLuongSangSo,
  soSangChuoiNhap,
  tuDonViGoc,
} from '../../utils/common';
import { lamTronGiaUsdt } from '../../utils/crypto';

/** Giá trị form: số lượng + đơn giá theo đơn vị đang chọn (mã trong cauHinh.dsDonVi), ngày DD/MM/YYYY */
interface IFormValues {
  loaiGiaoDich: ELOAI_GIAO_DICH;
  maSanPham: string;
  donVi: string;
  soLuong: string;
  donGia: string;
  phi: string;
  ngay: string;
  noiGiaoDich: string;
  ghiChu: string;
}

/** Schema theo cách đọc số tiền của loại tài sản (đồng: số nguyên có dấu chấm, USDT: số thập phân) */
const taoSchema = (tienSo: (text: string) => number): Yup.ObjectSchema<IFormValues> =>
  Yup.object({
    loaiGiaoDich: Yup.mixed<ELOAI_GIAO_DICH>().oneOf(Object.values(ELOAI_GIAO_DICH)).required(),
    maSanPham: Yup.string().required(),
    donVi: Yup.string().required(),
    soLuong: Yup.string()
      .required('Vui lòng nhập số lượng')
      .test('lon-hon-0', 'Số lượng phải lớn hơn 0', (v) => soLuongSangSo(v) > 0),
    donGia: Yup.string()
      .required('Vui lòng nhập giá')
      .test('lon-hon-0', 'Giá phải lớn hơn 0', (v) => tienSo(v) > 0),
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

/**
 * @screen
 * @description Thêm/sửa 1 giao dịch mua/bán vàng, bạc, tiền số (route param loaiTaiSan, SQLite): loại
 * giao dịch, sản phẩm, số lượng + đơn giá theo các đơn vị trong cấu hình (lưu theo đơn vị gốc: vàng
 * chỉ, bạc lượng, tiền số coin), phí, ngày, nơi giao dịch, ghi chú. Tiền tệ theo cấu hình (tiền số:
 * USDT), tiền số cho nhập tổng tiền thay đơn giá, chọn coin bằng ô gõ gợi ý (CoinAutocomplete). Gợi ý đơn giá từ giá hôm nay (mua:
 * giá bán ra, bán: giá mua vào; tiền số: giá thị trường). Chặn bán vượt số đang giữ tính theo thứ tự
 * ngày. Có giaoDichId => sửa (kèm nút xoá). Param maSanPham => chọn sẵn sản phẩm đó
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function TransactionForm() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'AssetTransactionForm'>();
  const { loaiTaiSan, giaoDichId } = params;
  const cauHinh = useCauHinh(loaiTaiSan);
  const donViDau = cauHinh.dsDonVi[0];
  const soLe = cauHinh.soLeSoLuong;
  const layHeSo = (ma: string) => cauHinh.dsDonVi.find((item) => item.ma === ma)?.heSo ?? 1;
  // Ô tiền: đồng => số nguyên "13.130.000", USDT => số thập phân "46893,5"
  const laUsdt = cauHinh.tienTe === ETIEN_TE.USDT;
  const tenTien = laUsdt ? 'USDT' : 'đồng';
  const formatTienGo = (text: string) =>
    laUsdt ? formatSoLuongKhiGo(text, SO_LE_GIA_USDT) : formatTienKhiGo(text);
  const tienSo = laUsdt ? soLuongSangSo : tienSangSo;
  const tienSangChuoi = (so: number) =>
    laUsdt ? soSangChuoiNhap(so, SO_LE_GIA_USDT) : formatTienKhiGo(String(Math.round(so)));
  const lamTronGia = (so: number) => (laUsdt ? lamTronGiaUsdt(so) : Math.round(so));
  const validationSchema = useMemo(() => taoSchema(laUsdt ? soLuongSangSo : tienSangSo), [laUsdt]);
  /** Ô giá đang nhập tổng tiền (tiền số) thay vì đơn giá */
  const [nhapTongTien, setNhapTongTien] = useState(false);

  const { data: giaoDich, isLoading } = useGetGiaoDich({ params: giaoDichId });
  const { data: dsGiaoDich } = useGetDanhSachGiaoDich({ params: loaiTaiSan });
  const { giaTheoMa } = useGiaTaiSan(loaiTaiSan);
  const { mutate: luuGiaoDich, isPending: isSaving } = useLuuGiaoDich();
  const { mutate: xoaGiaoDich, isPending: isDeleting } = useXoaGiaoDich();

  const { control, handleSubmit, reset, watch, setValue, getValues, setError } =
    useForm<IFormValues>({
      defaultValues: {
        loaiGiaoDich: params.loaiGiaoDich ?? ELOAI_GIAO_DICH.MUA,
        maSanPham: params.maSanPham ?? cauHinh.maSanPhamMacDinh,
        donVi: donViDau.ma,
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
      maSanPham: giaoDich.maSanPham,
      donVi: donViDau.ma,
      soLuong: soSangChuoiNhap(giaoDich.soLuong, soLe),
      donGia: tienSangChuoi(giaoDich.donGia),
      phi: giaoDich.phi ? tienSangChuoi(giaoDich.phi) : '',
      ngay: isoSangNgayHienThi(giaoDich.ngay),
      noiGiaoDich: giaoDich.noiGiaoDich ?? '',
      ghiChu: giaoDich.ghiChu ?? '',
    });
    setNhapTongTien(false);
    // Chỉ chạy khi tải xong giao dịch (tienSangChuoi tạo lại mỗi lần render, không đưa vào deps)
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
  const heSo = layHeSo(donVi);
  const nhanDonVi = cauHinh.donViTheoSanPham
    ? donViGoc(cauHinh, maSanPham)
    : cauHinh.dsDonVi.find((item) => item.ma === donVi)?.nhan ?? donViDau.nhan;

  // Gợi ý đơn giá hôm nay: mua theo giá tiệm bán ra, bán theo giá tiệm mua vào (tiền số: 1 giá)
  const gia = giaTheoMa[maSanPham];
  const giaGoiYGoc = !gia ? null : cauHinh.motGia || !laMua ? gia.giaMuaVao : gia.giaBanRa;
  const giaGoiY = giaGoiYGoc ? lamTronGia(giaGoiYGoc * heSo) : null;
  const soLuongSo = soLuongSangSo(soLuong);
  const giaNhap = tienSo(donGia);
  // Đơn giá theo đơn vị đang chọn (nhập tổng tiền => tổng / số lượng)
  const donGiaNhap = nhapTongTien ? (soLuongSo ? giaNhap / soLuongSo : 0) : giaNhap;
  const tienHang = nhapTongTien ? giaNhap : soLuongSo * giaNhap;
  const thanhTien = tienHang + (laMua ? tienSo(phi) : -tienSo(phi));

  // Đang giữ của sản phẩm đang chọn (không tính giao dịch đang sửa), để nhắc khi bán
  const dsKhac = (dsGiaoDich ?? []).filter((item) => item.id !== giaoDichId);
  // Gợi ý sẵn ở ô chọn coin: coin đã có giao dịch trước, rồi tới coin có sẵn
  const dsMaGoiY = [
    ...new Set([
      ...(dsGiaoDich ?? []).map((item) => item.maSanPham),
      ...CAU_HINH_DAU_TU[loaiTaiSan].dsSanPham.map((item) => item.ma),
    ]),
  ];
  const dangGiu = dsKhac
    .filter((item) => item.maSanPham === maSanPham)
    .reduce(
      (tong, item) =>
        tong + (item.loaiGiaoDich === ELOAI_GIAO_DICH.MUA ? item.soLuong : -item.soLuong),
      0
    );

  /** Đổi đơn vị: quy đổi luôn số lượng + đơn giá đang nhập để giữ nguyên ý nghĩa */
  const doiDonVi = (moi: string) => {
    const cu = getValues('donVi');
    if (moi === cu) return;
    const soLuongGoc = sangDonViGoc(soLuongSangSo(getValues('soLuong')), layHeSo(cu), soLe);
    const giaGoc = tienSo(getValues('donGia')) / layHeSo(cu);
    setValue('donVi', moi);
    if (soLuongGoc) {
      setValue('soLuong', soSangChuoiNhap(tuDonViGoc(soLuongGoc, layHeSo(moi), soLe), soLe));
    }
    // Tổng tiền không đổi theo đơn vị
    if (giaGoc && !nhapTongTien) setValue('donGia', tienSangChuoi(giaGoc * layHeSo(moi)));
  };

  /** Chuyển ô giá giữa đơn giá và tổng tiền, quy đổi luôn số đang nhập (cần có số lượng) */
  const doiCachNhapGia = (tongTien: boolean) => {
    if (tongTien === nhapTongTien) return;
    setNhapTongTien(tongTien);
    if (!giaNhap || !soLuongSo) {
      setValue('donGia', '');
      return;
    }
    setValue('donGia', tienSangChuoi(tongTien ? giaNhap * soLuongSo : giaNhap / soLuongSo));
  };

  const onSubmit = handleSubmit((values) => {
    const heSoNhap = layHeSo(values.donVi);
    const soLuongNhap = soLuongSangSo(values.soLuong);
    const gia = tienSo(values.donGia);
    const donGiaTheoDonVi = nhapTongTien ? gia / soLuongNhap : gia;
    const payload = {
      id: giaoDichId,
      loaiTaiSan,
      maSanPham: values.maSanPham,
      loaiGiaoDich: values.loaiGiaoDich,
      soLuong: sangDonViGoc(soLuongNhap, heSoNhap, soLe),
      donGia: lamTronGia(donGiaTheoDonVi / heSoNhap),
      phi: lamTronGia(tienSo(values.phi)),
      ngay: ngayHienThiSangIso(values.ngay)!,
      noiGiaoDich: values.noiGiaoDich.trim() || null,
      ghiChu: values.ghiChu.trim() || null,
    };

    // Sau khi lưu, không lúc nào được bán vượt số đang giữ (kể cả khi sửa/giảm 1 lần mua cũ).
    // Đổi sản phẩm thì kiểm tra cả sản phẩm cũ
    const dsSau = [...dsKhac, { ...payload, id: giaoDichId ?? Number.MAX_SAFE_INTEGER }];
    const dsMa = new Set([values.maSanPham, giaoDich?.maSanPham].filter(Boolean) as string[]);
    for (const ma of dsMa) {
      const vuot = soLuongBanVuot(dsSau, ma);
      if (vuot > 0) {
        setError('soLuong', {
          message: `Bán vượt số đang giữ ${formatSoLuong(
            vuot,
            cauHinh,
            ma
          )} (tính theo ngày giao dịch)`,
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
        `Xoá lần mua này sẽ làm các lần bán sau đó vượt số ${cauHinh.tenThuong} đang giữ. Hãy xoá hoặc sửa lần bán trước.`
      );
      return;
    }
    Alert.alert(
      'Xoá giao dịch',
      `Xoá lần ${LOAI_GIAO_DICH_LABEL[giaoDich.loaiGiaoDich].toLowerCase()} ${formatSoLuong(
        giaoDich.soLuong,
        cauHinh,
        giaoDich.maSanPham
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
                  {cauHinh.donViTheoSanPham ? 'Coin' : `Loại ${cauHinh.tenThuong}`}
                </Text>
                {cauHinh.choThemSanPham ? (
                  <CoinAutocomplete
                    cauHinh={cauHinh}
                    value={field.value}
                    onChange={field.onChange}
                    dsMaGoiY={dsMaGoiY}
                  />
                ) : (
                  <HStack className="flex-wrap gap-2">
                    {cauHinh.dsSanPham.map((item) => (
                      <Chip
                        key={item.ma}
                        nhan={item.tenNgan}
                        selected={field.value === item.ma}
                        onPress={() => field.onChange(item.ma)}
                      />
                    ))}
                  </HStack>
                )}
                {!laMua && (
                  <Text size="xs" className="text-muted-foreground">
                    Đang giữ {formatSoLuong(Math.max(dangGiu, 0), cauHinh, maSanPham)}
                  </Text>
                )}
              </VStack>
            )}
          />

          {cauHinh.dsDonVi.length > 1 && (
            <VStack space="xs">
              <Text size="sm" className="font-medium text-foreground">
                Đơn vị
              </Text>
              <HStack className="gap-2">
                {cauHinh.dsDonVi.map((item) => (
                  <Chip
                    key={item.ma}
                    nhan={item.nhan}
                    selected={donVi === item.ma}
                    onPress={() => doiDonVi(item.ma)}
                  />
                ))}
              </HStack>
            </VStack>
          )}

          <FormInput
            control={control}
            name="soLuong"
            label={`Số lượng (${nhanDonVi})`}
            isRequired
            placeholder={cauHinh.donViTheoSanPham ? 'VD: 0,0015' : 'VD: 2 hoặc 0,5'}
            keyboardType="decimal-pad"
            formatValue={(text) => formatSoLuongKhiGo(text, soLe)}
            helperText={
              donVi !== donViDau.ma && soLuongSo > 0
                ? `= ${formatSoLuong(sangDonViGoc(soLuongSo, heSo, soLe), cauHinh, maSanPham)}`
                : cauHinh.goiYDonVi
            }
          />

          <VStack space="xs">
            {cauHinh.choNhapTongTien && (
              <HStack className="gap-2">
                <Chip
                  nhan="Nhập đơn giá"
                  selected={!nhapTongTien}
                  onPress={() => doiCachNhapGia(false)}
                />
                <Chip
                  nhan="Nhập tổng tiền"
                  selected={nhapTongTien}
                  onPress={() => doiCachNhapGia(true)}
                />
              </HStack>
            )}
            <FormInput
              control={control}
              name="donGia"
              label={
                nhapTongTien
                  ? `Tổng tiền ${laMua ? 'đã trả' : 'nhận được'} (${tenTien}, chưa gồm phí)`
                  : `Đơn giá (${tenTien}/${nhanDonVi})`
              }
              isRequired
              keyboardType={laUsdt ? 'decimal-pad' : 'number-pad'}
              formatValue={formatTienGo}
              helperText={
                nhapTongTien && donGiaNhap > 0
                  ? `Đơn giá ≈ ${formatGia(donGiaNhap, cauHinh.tienTe)}${kyHieuTien(
                      cauHinh.tienTe
                    )}/${nhanDonVi}`
                  : undefined
              }
            />
            {!!giaGoiY && !nhapTongTien && giaNhap !== giaGoiY && (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setValue('donGia', tienSangChuoi(giaGoiY), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                className="rounded-lg bg-primary/10 px-3 py-2 active:opacity-70"
              >
                <HStack className="items-center gap-2">
                  <Ionicon name="pricetag-outline" size={18} color={theme.PRIMARY} />
                  <Text size="sm" className="flex-1 text-foreground">
                    Giá {cauHinh.motGia ? '' : laMua ? 'tiệm bán ra ' : 'tiệm mua vào '}hiện tại:{' '}
                    <Text size="sm" className="font-medium text-primary">
                      {formatGia(giaGoiY, cauHinh.tienTe)}
                      {kyHieuTien(cauHinh.tienTe)}/{nhanDonVi}
                    </Text>
                  </Text>
                </HStack>
              </Pressable>
            )}
          </VStack>

          <FormInput
            control={control}
            name="phi"
            label={laUsdt ? 'Phí (USDT, nếu có)' : 'Phí (nếu có)'}
            placeholder={laUsdt ? 'VD: 0,1' : 'VD: phí gia công, phí đổi'}
            keyboardType={laUsdt ? 'decimal-pad' : 'number-pad'}
            formatValue={formatTienGo}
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
            placeholder={cauHinh.goiYNoiGiaoDich}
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
                    placeholder={cauHinh.goiYGhiChu}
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
                {tienSo(phi) ? (laMua ? ' (gồm phí)' : ' (đã trừ phí)') : ''}
              </Text>
              <Text className="font-semibold">{formatTien(thanhTien, true, cauHinh.tienTe)}</Text>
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
