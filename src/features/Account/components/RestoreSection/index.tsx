import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Toast from 'react-native-toast-message';
import FormInput from 'src/components/FormInput';
import { Ionicon } from 'src/components/Icons';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { DATE_TIME_FORMAT } from 'src/constants';
import { xacThucNeuBatKhoa } from 'src/features/AppLock/services';
import * as Yup from 'yup';
import {
  chonFileSaoLuu,
  chuanHoaDsNhom,
  coBanDuPhong,
  ELOI_SAO_LUU,
  hoanTacKhoiPhuc,
  IFileSaoLuuDaDoc,
  khoiPhucDuLieu,
  NHAN_BANG,
  NHOM_DU_LIEU,
} from '../../services';
import { giaiMaFileSaoLuu, LoiSaoLuu } from '../../utils/backup';
import { khoiDongLai, xacNhan } from '../../utils/dialog';

interface IFormValues {
  matKhau: string;
}

const validationSchema: Yup.ObjectSchema<IFormValues> = Yup.object({
  matKhau: Yup.string().defined(),
});

/**
 * @component
 * @description Phần "Khôi phục" ở màn Sao lưu & khôi phục: chọn file => xem trước (ngày tạo,
 * thiết bị, số bản ghi từng loại) => nhập mật khẩu nếu có => xác nhận thay thế (bản một phần: chỉ
 * các nhóm trong file, dữ liệu khác giữ nguyên) => xác thực
 * vân tay (nếu bật khoá app) => khôi phục (tự giữ bản dự phòng) => khởi động lại app.
 * Có bản dự phòng => nút hoàn tác lần khôi phục gần nhất
 */
export default function RestoreSection() {
  const theme = useAppTheme();
  const [daDoc, setDaDoc] = useState<IFileSaoLuuDaDoc | null>(null);
  const [dangXuLy, setDangXuLy] = useState(false);
  const [coDuPhong, setCoDuPhong] = useState(false);

  const { control, handleSubmit, reset, setError } = useForm<IFormValues>({
    defaultValues: { matKhau: '' },
    resolver: yupResolver(validationSchema),
  });

  useEffect(() => {
    coBanDuPhong().then(setCoDuPhong);
  }, []);

  const chonFile = async () => {
    try {
      const ketQua = await chonFileSaoLuu();
      if (!ketQua) return;
      setDaDoc(ketQua);
      reset({ matKhau: '' });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Không đọc được file',
        text2: error instanceof LoiSaoLuu ? error.message : String(error),
      });
    }
  };

  const dsNhom = chuanHoaDsNhom(daDoc?.thongTin.dsNhom);
  const tenCacNhom = dsNhom?.map((nhom) => NHOM_DU_LIEU[nhom].ten);

  const onKhoiPhuc = handleSubmit(async ({ matKhau }) => {
    if (!daDoc) return;
    setDangXuLy(true);
    try {
      let noiDung;
      try {
        noiDung = await giaiMaFileSaoLuu(daDoc, matKhau);
      } catch (error) {
        if (
          error instanceof LoiSaoLuu &&
          [ELOI_SAO_LUU.CAN_MAT_KHAU, ELOI_SAO_LUU.SAI_MAT_KHAU].includes(error.ma)
        ) {
          setError('matKhau', { message: error.message });
          return;
        }
        throw error;
      }

      const ngay = moment(daDoc.thongTin.taoLuc).format(DATE_TIME_FORMAT);
      const dongY = tenCacNhom
        ? await xacNhan(
            `Thay thế ${tenCacNhom.length} mục dữ liệu?`,
            `${tenCacNhom
              .map((ten) => `• ${ten}`)
              .join(
                '\n'
              )}\n\nCác mục trên sẽ được thay bằng bản sao lưu lúc ${ngay}, dữ liệu khác giữ nguyên. App giữ 1 bản dự phòng của dữ liệu hiện tại để hoàn tác nếu cần.`,
            'Khôi phục'
          )
        : await xacNhan(
            'Thay thế toàn bộ dữ liệu?',
            `Dữ liệu hiện tại sẽ được thay bằng bản sao lưu lúc ${ngay}. App giữ 1 bản dự phòng của dữ liệu hiện tại để hoàn tác nếu cần.`,
            'Khôi phục'
          );
      if (!dongY) return;
      if (!(await xacThucNeuBatKhoa('Xác thực để khôi phục dữ liệu'))) return;

      await khoiPhucDuLieu(noiDung, daDoc.thongTin.phienBanDuLieu, { dsNhom });
      khoiDongLai('Đã khôi phục dữ liệu');
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Không khôi phục được',
        text2: error instanceof LoiSaoLuu ? error.message : String(error),
      });
    } finally {
      setDangXuLy(false);
    }
  });

  const onHoanTac = async () => {
    if (
      !(await xacNhan(
        'Hoàn tác lần khôi phục?',
        'Đưa dữ liệu về như trước lần khôi phục gần nhất. Thay đổi từ sau lần khôi phục đó sẽ mất.',
        'Hoàn tác'
      ))
    ) {
      return;
    }
    if (!(await xacThucNeuBatKhoa('Xác thực để hoàn tác khôi phục'))) return;
    setDangXuLy(true);
    try {
      await hoanTacKhoiPhuc();
      khoiDongLai('Đã hoàn tác');
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Không hoàn tác được', text2: String(error) });
    } finally {
      setDangXuLy(false);
    }
  };

  const dsBanGhi = daDoc
    ? Object.entries(daDoc.thongTin.soBanGhi).filter(([, soDong]) => soDong > 0)
    : [];

  return (
    <VStack space="md">
      {daDoc ? (
        <VStack className="gap-3 rounded-2xl bg-secondary p-4">
          <HStack className="items-start gap-2">
            <Ionicon name="document-text-outline" size={22} color={theme.PRIMARY} />
            <VStack className="flex-1 gap-0.5">
              <Text className="font-semibold">
                Sao lưu lúc {moment(daDoc.thongTin.taoLuc).format(DATE_TIME_FORMAT)}
              </Text>
              <Text size="xs" className="text-muted-foreground">
                {daDoc.thongTin.thietBi} · app {daDoc.thongTin.phienBanApp}
                {daDoc.coMatKhau ? ' · có mật khẩu' : ''}
              </Text>
              {!!tenCacNhom && (
                <Text size="xs" className="text-point-orange">
                  Sao lưu một phần: {tenCacNhom.join(', ')}. Khôi phục chỉ thay các mục này
                </Text>
              )}
            </VStack>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bỏ chọn file"
              hitSlop={8}
              disabled={dangXuLy}
              onPress={() => setDaDoc(null)}
            >
              <Ionicon name="close" size={20} color={theme.TEXT_TERNARY} />
            </Pressable>
          </HStack>
          <VStack className="gap-1">
            {dsBanGhi.length ? (
              dsBanGhi.map(([bang, soDong]) => (
                <HStack key={bang}>
                  <Text size="sm" className="flex-1 text-muted-foreground">
                    {NHAN_BANG[bang] ?? bang}
                  </Text>
                  <Text size="sm" className="font-medium">
                    {soDong}
                  </Text>
                </HStack>
              ))
            ) : (
              <Text size="sm" className="text-muted-foreground">
                File không có dữ liệu
              </Text>
            )}
          </VStack>
        </VStack>
      ) : (
        <Text size="sm" className="text-muted-foreground">
          Chọn file .luongket đã sao lưu. Bản toàn bộ thay mọi dữ liệu hiện tại; bản một phần chỉ
          thay các mục có trong file.
        </Text>
      )}

      {daDoc?.coMatKhau && (
        <FormInput
          control={control}
          name="matKhau"
          label="Mật khẩu file"
          isRequired
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
        />
      )}

      {/* key riêng: 2 nút khác variant ở cùng vị trí, dùng lại component => NativeWind phải nâng cấp
          sau lần render đầu, bản dev in cảnh báo bằng JSON.stringify props và ném lỗi navigation */}
      {daDoc ? (
        <Button
          key="khoiPhuc"
          variant="destructive"
          className="h-12"
          isDisabled={dangXuLy}
          onPress={() => onKhoiPhuc()}
        >
          {dangXuLy && <ButtonSpinner color={theme.WHITE} />}
          <ButtonText>
            {dangXuLy
              ? 'Đang xử lý...'
              : tenCacNhom
              ? 'Khôi phục (thay các mục trên)'
              : 'Khôi phục (thay thế dữ liệu)'}
          </ButtonText>
        </Button>
      ) : (
        <Button
          key="chonFile"
          variant="outline"
          className="h-12"
          isDisabled={dangXuLy}
          onPress={chonFile}
        >
          <ButtonText>Chọn file sao lưu</ButtonText>
        </Button>
      )}

      {coDuPhong && !daDoc && (
        <Pressable
          accessibilityRole="button"
          disabled={dangXuLy}
          onPress={onHoanTac}
          className="flex-row items-center justify-center gap-1.5 py-2 active:opacity-60"
        >
          <Ionicon name="arrow-undo-outline" size={18} color={theme.PRIMARY} />
          <Text size="sm" className="font-medium text-primary">
            Hoàn tác lần khôi phục gần nhất
          </Text>
        </Pressable>
      )}
    </VStack>
  );
}
