import { useAtom } from 'jotai';
import { Switch } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import useXacThucKhiHien from 'src/features/Work/hooks/useXacThucKhiHien';
import { hienLuongMacDinhAtom } from 'src/features/Work/services';

/**
 * @component
 * @description Bật/tắt mặc định hiện số tiền lương (tab Công việc > Nơi làm việc).
 * Nút mắt ở màn Nơi làm việc vẫn đổi tạm được trong phiên. Bật (hiện) => xác thực vân tay/mã PIN
 * trước; tắt => không cần
 */
export default function SalaryVisibilitySetting() {
  const theme = useAppTheme();
  const [hienLuongMacDinh, setHienLuongMacDinh] = useAtom(hienLuongMacDinhAtom);
  const xacThuc = useXacThucKhiHien('Xác thực để mặc định hiện số tiền');

  const onValueChange = async (value: boolean) => {
    if (value && !(await xacThuc())) return;
    setHienLuongMacDinh(value);
  };

  return (
    <HStack className="items-center gap-3 rounded-xl bg-secondary px-4 py-3">
      <Ionicon name="cash-outline" size={22} color={theme.PRIMARY} />
      <VStack className="flex-1">
        <Text className="font-medium">Hiện mức lương</Text>
        <Text size="sm" className="text-muted-foreground">
          {hienLuongMacDinh ? 'Mặc định hiện số tiền' : 'Mặc định ẩn số tiền (••••••)'}
        </Text>
      </VStack>
      <Switch
        accessibilityLabel="Mặc định hiện mức lương"
        value={hienLuongMacDinh}
        onValueChange={onValueChange}
        trackColor={{ false: theme.BORDER_SECONDARY, true: theme.PRIMARY }}
        thumbColor={theme.WHITE}
      />
    </HStack>
  );
}
