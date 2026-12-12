import { useAtom, useAtomValue } from 'jotai';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import LoadingScreen from 'src/components/LoadingScreen';
import { Box } from 'src/components/ui/box';
import { Button, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { EGIOI_TINH } from 'src/features/Account/services';
import PensionFormulaModal from '../../components/PensionFormulaModal';
import PensionScenarioCard from '../../components/PensionScenarioCard';
import useUocTinhLuongHuu from '../../hooks/useUocTinhLuongHuu';
import {
  DS_TANG_LUONG_GIA_DINH,
  hienLuongAtom,
  SO_NAM_DONG_TOI_THIEU_HUU,
  tangLuongGiaDinhAtom,
} from '../../services';
import { formatSoTien, formatSoThang, isoSangThangHienThi } from '../../utils';
import { formatTuoi, formatTyLe, soNamDatToiDa } from '../../utils/pension';

/** Màn trống khi thiếu dữ liệu: lời nhắn + nút đi bổ sung */
const ThieuDuLieu = ({
  noiDung,
  nhanNut,
  onPress,
}: {
  noiDung: string;
  nhanNut: string;
  onPress: () => void;
}) => (
  <VStack className="flex-1 items-center justify-center gap-4 bg-background p-6">
    <Text className="text-center text-muted-foreground">{noiDung}</Text>
    <Button className="h-11" onPress={onPress}>
      <ButtonText>{nhanNut}</ButtonText>
    </Button>
  </VStack>
);

/**
 * @screen
 * @description Ước tính lương hưu (Luật BHXH 2024): thời điểm nghỉ hưu theo lộ trình tuổi, giả
 * định tăng lương đóng mỗi năm, 2 kịch bản đóng tiếp / dừng đóng, tiến độ tới tỷ lệ 75%, modal cách
 * tính. Dữ liệu: ngày sinh + giới tính (Tài khoản), quá trình + mức đóng BHXH. Nút mắt ở header
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function PensionEstimate() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const hienLuong = useAtomValue(hienLuongAtom);
  const [tangLuong, setTangLuong] = useAtom(tangLuongGiaDinhAtom);
  const [moCachTinh, setMoCachTinh] = useState(false);
  const { uocTinh, gioiTinh, thieuThongTin, chuaCoQuaTrinh, isLoading } = useUocTinhLuongHuu();

  if (isLoading) return <LoadingScreen />;
  if (thieuThongTin) {
    return (
      <ThieuDuLieu
        noiDung="Cần ngày sinh và giới tính để tính tuổi nghỉ hưu và tỷ lệ hưởng."
        nhanNut="Cập nhật thông tin cá nhân"
        onPress={() => navigation.navigate(SCREENS_NAME.PERSONAL_INFO)}
      />
    );
  }
  if (chuaCoQuaTrinh || !uocTinh || !gioiTinh) {
    return (
      <ThieuDuLieu
        noiDung="Nhập quá trình đóng và mức lương đóng BHXH để ước tính lương hưu."
        nhanNut="Đi tới Bảo hiểm xã hội"
        onPress={() => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE)}
      />
    );
  }

  const { nghiHuu, dungDong, dongTiep } = uocTinh;
  const soNamToiDa = soNamDatToiDa(gioiTinh);
  const phanTramToiDa = Math.min(100, Math.round((dungDong.soNamTinh / soNamToiDa) * 100));

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="xl">
        {/* Thời điểm nghỉ hưu */}
        <VStack className="items-center gap-1 rounded-2xl bg-primary/10 p-4">
          <Text size="sm" className="text-muted-foreground">
            {nghiHuu.daDuTuoi ? 'Đã đủ tuổi nghỉ hưu từ' : 'Nghỉ hưu vào'}
          </Text>
          <Text size="2xl" className="font-semibold text-primary">
            Tháng {isoSangThangHienThi(nghiHuu.thangDuTuoi)}
          </Text>
          <Text size="sm" className="text-center text-muted-foreground">
            {formatTuoi(nghiHuu.tuoiThang)} ({gioiTinh === EGIOI_TINH.NU ? 'nữ' : 'nam'}) · hưởng
            lương hưu từ {isoSangThangHienThi(nghiHuu.thangHuong)}
          </Text>
          {!nghiHuu.daDuTuoi && (
            <Text size="sm" className="font-medium">
              Còn {formatSoThang(nghiHuu.soThangConLai)}
            </Text>
          )}
        </VStack>

        {/* Giả định tăng lương (chỉ ảnh hưởng kịch bản đóng tiếp) */}
        {!!dongTiep && (
          <VStack space="sm">
            <VStack>
              <Text className="font-semibold text-muted-foreground">
                Giả định tăng lương đóng mỗi năm
              </Text>
              <Text size="xs" className="text-muted-foreground">
                Từ mức đóng gần nhất {formatSoTien(uocTinh.mucDongGanNhat ?? 0, hienLuong)}, áp dụng
                cho kịch bản đóng tiếp
              </Text>
            </VStack>
            <HStack className="gap-2">
              {DS_TANG_LUONG_GIA_DINH.map((phanTram) => {
                const selected = phanTram === tangLuong;
                return (
                  <Pressable
                    key={phanTram}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => setTangLuong(phanTram)}
                    className={`flex-1 items-center rounded-lg border py-2 ${
                      selected ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                  >
                    <Text
                      size="sm"
                      className={selected ? 'font-medium text-primary' : 'text-foreground'}
                    >
                      {phanTram}%
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>
          </VStack>
        )}

        {/* 2 kịch bản */}
        <VStack space="md">
          {!!dongTiep && (
            <PensionScenarioCard
              tieuDe="Nếu đóng tiếp tới khi nghỉ hưu"
              moTa={`Đóng liên tục tới ${isoSangThangHienThi(nghiHuu.thangDuTuoi)}${
                tangLuong ? `, lương đóng tăng ${tangLuong}%/năm` : ', giữ mức đóng hiện tại'
              }`}
              kichBan={dongTiep}
              noiBat
            />
          )}
          <PensionScenarioCard
            tieuDe={dongTiep ? 'Nếu dừng đóng từ bây giờ' : 'Theo thời gian đã đóng'}
            moTa="Chỉ tính thời gian đã đóng tới tháng trước"
            kichBan={dungDong}
            noiBat={!dongTiep}
          />
        </VStack>

        {/* Tiến độ tới tỷ lệ tối đa */}
        <VStack space="sm">
          <Text className="font-semibold text-muted-foreground">Tiến độ tới tỷ lệ tối đa 75%</Text>
          <VStack className="gap-2 rounded-2xl bg-secondary p-4">
            <HStack className="items-baseline">
              <Text size="sm" className="flex-1">
                Đã đóng {formatSoThang(dungDong.soThangDong)} / {soNamToiDa} năm
              </Text>
              <Text size="sm" className="font-semibold text-primary">
                {dungDong.tyLe !== null
                  ? formatTyLe(dungDong.tyLe)
                  : `Chưa đủ ${SO_NAM_DONG_TOI_THIEU_HUU} năm`}
              </Text>
            </HStack>
            <Box
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 100, now: phanTramToiDa }}
              className="h-2 overflow-hidden rounded-full bg-primary/20"
            >
              <Box
                className="h-full rounded-full bg-primary"
                style={{ width: `${phanTramToiDa}%` }}
              />
            </Box>
            <Text size="xs" className="text-muted-foreground">
              {uocTinh.daDatToiDa
                ? 'Đã đủ số năm để hưởng tỷ lệ tối đa 75%.'
                : uocTinh.thangDatToiDa
                ? `Nếu đóng liên tục, đạt 75% vào tháng ${isoSangThangHienThi(
                    uocTinh.thangDatToiDa
                  )}.`
                : `Cần ${soNamToiDa} năm đóng để đạt 75%; đóng liên tục tới khi nghỉ hưu vẫn chưa đủ.`}
            </Text>
          </VStack>
        </VStack>

        {uocTinh.soThangThieuLuong > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE)}
            className="flex-row items-center gap-2 rounded-xl bg-secondary px-4 py-3 active:opacity-70"
          >
            <Ionicon name="alert-circle-outline" size={20} color={theme.WARNING} />
            <Text size="sm" className="flex-1">
              {uocTinh.soThangThieuLuong} tháng đã đóng nhưng chưa nhập mức lương đóng nên chưa vào
              bình quân. Bấm để bổ sung.
            </Text>
            <Ionicon name="chevron-forward" size={18} color={theme.TEXT_TERNARY} />
          </Pressable>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => setMoCachTinh(true)}
          className="flex-row items-center justify-center gap-1.5 py-2 active:opacity-60"
        >
          <Ionicon name="information-circle-outline" size={18} color={theme.PRIMARY} />
          <Text size="sm" className="font-medium text-primary">
            Cách tính
          </Text>
        </Pressable>

        <Text size="xs" className="text-center text-muted-foreground">
          Ước tính theo Luật BHXH 2024 từ dữ liệu bạn nhập, chỉ để tham khảo. Số liệu chính thức do
          cơ quan BHXH tính khi giải quyết hưởng.
        </Text>
      </VStack>

      <PensionFormulaModal visible={moCachTinh} onClose={() => setMoCachTinh(false)} />
    </ScrollView>
  );
}
