import { useAtomValue } from 'jotai';
import { ReactNode, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Input, InputField } from 'src/components/ui/input';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { vungLuongAtom } from '../../services';
import CalculationSettingSummary from '../../components/CalculationSettingSummary';
import useNguoiPhuThuoc from '../../hooks/useNguoiPhuThuoc';
import { formatLuong, formatTienKhiGo, thangHienTaiIso, tienSangSo } from '../../utils';
import { formatTyLe } from '../../utils/pension';
import { tinhLuongTuGross, tinhLuongTuNet } from '../../utils/salaryCalculator';
import { formatTienRutGon } from '../../utils/income';
import { tyLeDongTheoThang } from '../../utils/socialInsurance';

const tien = (soTien: number) => formatLuong(soTien, true);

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
    className={`flex-1 items-center rounded-lg border py-2 ${
      selected ? 'border-primary bg-primary/10' : 'border-border'
    }`}
  >
    <Text size="sm" className={selected ? 'font-medium text-primary' : 'text-foreground'}>
      {nhan}
    </Text>
  </Pressable>
);

const Tab = ({
  nhan,
  selected,
  onPress,
}: {
  nhan: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="tab"
    accessibilityState={{ selected }}
    onPress={onPress}
    className={`flex-1 items-center rounded-lg py-2 ${selected ? 'bg-background' : ''}`}
  >
    <Text
      size="sm"
      className={selected ? 'font-semibold text-foreground' : 'text-muted-foreground'}
    >
      {nhan}
    </Text>
  </Pressable>
);

/** Nút tròn +/- */
const NutSo = ({
  icon,
  nhan,
  disabled,
  onPress,
}: {
  icon: 'add' | 'remove';
  nhan: string;
  disabled?: boolean;
  onPress: () => void;
}) => {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nhan}
      disabled={disabled}
      onPress={onPress}
      className={`h-9 w-9 items-center justify-center rounded-full border border-border ${
        disabled ? 'opacity-30' : 'active:bg-primary/10'
      }`}
    >
      <Ionicon name={icon} size={20} color={theme.PRIMARY} />
    </Pressable>
  );
};

const Nhan = ({ children }: { children: ReactNode }) => (
  <Text size="sm" className="font-medium text-foreground">
    {children}
  </Text>
);

const Dong = ({
  nhan,
  giaTri,
  dam,
  am,
}: {
  nhan: string;
  giaTri: number;
  dam?: boolean;
  /** Khoản trừ => hiện dấu "-" */
  am?: boolean;
}) => (
  <HStack className="items-baseline gap-3 py-1">
    <Text size="sm" className={`flex-1 ${dam ? 'font-semibold' : 'text-muted-foreground'}`}>
      {nhan}
    </Text>
    <Text size="sm" className={dam ? 'font-semibold' : 'font-medium'}>
      {am && giaTri > 0 ? '-' : ''}
      {tien(giaTri)}
    </Text>
  </HStack>
);

/**
 * @screen
 * @description Máy tính lương Gross <=> Net theo luật hiện hành: bảo hiểm bắt buộc (có trần BHXH
 * theo lương cơ sở, BHTN theo vùng), giảm trừ gia cảnh, thuế TNCN lũy tiến từng bậc, chi phí công
 * ty. Lương đóng bảo hiểm theo gross hoặc mức khác. Vùng lấy từ cài đặt chung (tab Tài khoản), số
 * người phụ thuộc theo danh sách người phụ thuộc tháng này (chỉnh tạm được để thử, không lưu)
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function SalaryCalculator() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'SalaryCalculator'>();
  const navigation = useAppNavigation();
  const { soNguoiThangNay } = useNguoiPhuThuoc();
  // Chỉnh tạm số người phụ thuộc để thử. null = theo danh sách
  const [soNguoiThu, setSoNguoiThu] = useState<number | null>(null);
  const soNguoiPhuThuoc = soNguoiThu ?? soNguoiThangNay;
  const vung = useAtomValue(vungLuongAtom);

  const [tuGross, setTuGross] = useState(true);
  const [soTien, setSoTien] = useState(params?.gross ? formatTienKhiGo(String(params.gross)) : '');
  const [dongTheoGross, setDongTheoGross] = useState(true);
  const [luongDongBh, setLuongDongBh] = useState('');

  const tyLe = tyLeDongTheoThang(thangHienTaiIso());
  const giaTri = tienSangSo(soTien);

  const ketQua = useMemo(() => {
    if (!giaTri) return null;
    const thamSo = {
      soNguoiPhuThuoc,
      vung,
      luongDongBh: dongTheoGross ? null : tienSangSo(luongDongBh),
    };
    return tuGross ? tinhLuongTuGross(giaTri, thamSo) : tinhLuongTuNet(giaTri, thamSo);
  }, [giaTri, soNguoiPhuThuoc, vung, dongTheoGross, luongDongBh, tuGross]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <VStack space="lg">
          <HStack className="rounded-xl bg-secondary p-1">
            <Tab nhan="Gross → Net" selected={tuGross} onPress={() => setTuGross(true)} />
            <Tab nhan="Net → Gross" selected={!tuGross} onPress={() => setTuGross(false)} />
          </HStack>

          <VStack space="xs">
            <Nhan>{tuGross ? 'Lương gross (VNĐ/tháng)' : 'Lương net (VNĐ/tháng)'}</Nhan>
            <Input className="h-12">
              <InputField
                value={soTien}
                onChangeText={(text) => setSoTien(formatTienKhiGo(text))}
                placeholder="VD: 30.000.000"
                keyboardType="number-pad"
                className="text-lg"
              />
            </Input>
            <Text size="xs" className="text-muted-foreground">
              {tuGross
                ? 'Lương ghi trên hợp đồng, trước khi trừ bảo hiểm và thuế'
                : 'Số tiền thực nhận sau khi trừ bảo hiểm và thuế'}
            </Text>
          </VStack>

          <VStack space="xs">
            <Nhan>Lương đóng bảo hiểm</Nhan>
            <HStack className="gap-2">
              <Chip
                nhan="Theo lương gross"
                selected={dongTheoGross}
                onPress={() => setDongTheoGross(true)}
              />
              <Chip
                nhan="Mức khác"
                selected={!dongTheoGross}
                onPress={() => setDongTheoGross(false)}
              />
            </HStack>
            {!dongTheoGross && (
              <Input className="h-11">
                <InputField
                  value={luongDongBh}
                  onChangeText={(text) => setLuongDongBh(formatTienKhiGo(text))}
                  placeholder="Mức lương đóng BHXH, VD: 6.000.000"
                  keyboardType="number-pad"
                />
              </Input>
            )}
          </VStack>

          <CalculationSettingSummary />

          <VStack className="gap-1 rounded-xl bg-secondary px-4 py-3">
            <HStack className="items-center gap-3">
              <Ionicon name="people-outline" size={20} color={theme.PRIMARY} />
              <VStack className="flex-1">
                <Text size="sm" className="font-medium">
                  Người phụ thuộc
                </Text>
                <Text size="xs" className="text-muted-foreground">
                  {soNguoiThu === null
                    ? 'Theo danh sách tháng này'
                    : `Đang thử, danh sách tháng này: ${soNguoiThangNay}`}
                </Text>
              </VStack>
              <NutSo
                icon="remove"
                nhan="Bớt 1 người phụ thuộc"
                disabled={soNguoiPhuThuoc <= 0}
                onPress={() => setSoNguoiThu(soNguoiPhuThuoc - 1)}
              />
              <Text size="lg" className="w-6 text-center font-semibold">
                {soNguoiPhuThuoc}
              </Text>
              <NutSo
                icon="add"
                nhan="Thêm 1 người phụ thuộc"
                onPress={() => setSoNguoiThu(soNguoiPhuThuoc + 1)}
              />
            </HStack>
            <HStack className="justify-end gap-4">
              {soNguoiThu !== null && (
                <Pressable accessibilityRole="button" onPress={() => setSoNguoiThu(null)}>
                  <Text size="sm" className="font-medium text-primary">
                    Theo danh sách
                  </Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate(SCREENS_NAME.DEPENDENT_LIST)}
              >
                <Text size="sm" className="font-medium text-primary">
                  Quản lý danh sách
                </Text>
              </Pressable>
            </HStack>
          </VStack>

          {!!ketQua && (
            <>
              <HStack className="rounded-2xl bg-primary/10 p-4">
                <VStack className="flex-1 items-center gap-0.5">
                  <Text size="xs" className="text-muted-foreground">
                    Gross
                  </Text>
                  <Text
                    size={tuGross ? 'lg' : 'xl'}
                    className={tuGross ? 'font-medium' : 'font-semibold text-primary'}
                  >
                    {tien(ketQua.gross)}
                  </Text>
                </VStack>
                <Ionicon name="arrow-forward" size={20} color={theme.TEXT_TERNARY} />
                <VStack className="flex-1 items-center gap-0.5">
                  <Text size="xs" className="text-muted-foreground">
                    Net
                  </Text>
                  <Text
                    size={tuGross ? 'xl' : 'lg'}
                    className={tuGross ? 'font-semibold text-primary' : 'font-medium'}
                  >
                    {tien(ketQua.net)}
                  </Text>
                </VStack>
              </HStack>

              <VStack space="sm">
                <Text className="font-semibold text-muted-foreground">Chi tiết</Text>
                <VStack className="rounded-2xl bg-secondary px-4 py-3">
                  <Dong nhan="Lương gross" giaTri={ketQua.gross} dam />
                  <Dong
                    nhan={`BHXH (${formatTyLe(tyLe.nguoiLaoDong.bhxh)})`}
                    giaTri={ketQua.nguoiLaoDong.bhxh}
                    am
                  />
                  <Dong
                    nhan={`BHYT (${formatTyLe(tyLe.nguoiLaoDong.bhyt)})`}
                    giaTri={ketQua.nguoiLaoDong.bhyt}
                    am
                  />
                  <Dong
                    nhan={`BHTN (${formatTyLe(tyLe.nguoiLaoDong.bhtn)})`}
                    giaTri={ketQua.nguoiLaoDong.bhtn}
                    am
                  />
                  {(ketQua.biGioiHanTranBhxh || ketQua.biGioiHanTranBhtn) && (
                    <Text size="xs" className="pb-1 text-muted-foreground">
                      Lương đóng vượt mức trần nên bảo hiểm chỉ tính trên mức trần
                      {ketQua.biGioiHanTranBhxh && !ketQua.biGioiHanTranBhtn ? ' (BHXH, BHYT)' : ''}
                    </Text>
                  )}
                  <Divider className="my-1 opacity-50" />
                  <Dong nhan="Thu nhập trước thuế" giaTri={ketQua.thuNhapTruocThue} dam />
                  <Dong nhan="Giảm trừ bản thân" giaTri={ketQua.giamTruBanThan} am />
                  {soNguoiPhuThuoc > 0 && (
                    <Dong
                      nhan={`Giảm trừ ${soNguoiPhuThuoc} người phụ thuộc`}
                      giaTri={ketQua.giamTruPhuThuoc}
                      am
                    />
                  )}
                  <Dong nhan="Thu nhập tính thuế" giaTri={ketQua.thuNhapTinhThue} />
                  <Dong nhan="Thuế TNCN" giaTri={ketQua.thue} am />
                  <Divider className="my-1 opacity-50" />
                  <Dong nhan="Lương net" giaTri={ketQua.net} dam />
                </VStack>
              </VStack>

              {ketQua.thueTheoBac.length > 0 && (
                <VStack space="sm">
                  <Text className="font-semibold text-muted-foreground">Thuế theo từng bậc</Text>
                  <VStack className="rounded-2xl bg-secondary px-4 py-3">
                    {ketQua.thueTheoBac.map((bac, index) => (
                      <HStack key={bac.tu} className="items-baseline gap-3 py-1">
                        <Text size="sm" className="flex-1 text-muted-foreground">
                          Bậc {index + 1} ({formatTienRutGon(bac.tu)}–
                          {bac.den ? formatTienRutGon(bac.den) : '…'}) · {formatTyLe(bac.thueSuat)}
                        </Text>
                        <Text size="sm" className="font-medium">
                          {tien(bac.thue)}
                        </Text>
                      </HStack>
                    ))}
                  </VStack>
                </VStack>
              )}

              <VStack space="sm">
                <Text className="font-semibold text-muted-foreground">Công ty trả</Text>
                <VStack className="rounded-2xl bg-secondary px-4 py-3">
                  <Dong nhan="Lương gross" giaTri={ketQua.gross} />
                  <Dong
                    nhan={`BHXH (${formatTyLe(tyLe.congTy.bhxh)})`}
                    giaTri={ketQua.congTy.bhxh}
                  />
                  <Dong
                    nhan={`BHYT (${formatTyLe(tyLe.congTy.bhyt)})`}
                    giaTri={ketQua.congTy.bhyt}
                  />
                  <Dong
                    nhan={`BHTN (${formatTyLe(tyLe.congTy.bhtn)})`}
                    giaTri={ketQua.congTy.bhtn}
                  />
                  <Divider className="my-1 opacity-50" />
                  <Dong nhan="Tổng chi phí công ty" giaTri={ketQua.tongChiPhiCongTy} dam />
                </VStack>
              </VStack>
            </>
          )}

          <Text size="xs" className="text-center text-muted-foreground">
            Áp dụng cho người cư trú, hợp đồng từ 3 tháng, theo biểu thuế 5 bậc và giảm trừ gia cảnh
            từ 2026. Chưa trừ các khoản phụ cấp miễn thuế (ăn trưa, điện thoại...). Chỉ để tham
            khảo.
          </Text>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
