import { useAtom } from 'jotai';
import { Ionicon } from 'src/components/Icons';
import { Pressable } from 'src/components/ui/pressable';
import { useAppTheme } from 'src/configs/theme';
import useXacThucKhiHien from '../../hooks/useXacThucKhiHien';
import { hienLuongAtom } from '../../services';

/**
 * @component
 * @description Nút mắt hiện/ẩn số tiền lương (dùng ở header + mục Lương). Trạng thái chung toàn app,
 * chỉ giữ trong phiên; mặc định khi mở app cài ở tab Tài khoản (SalaryVisibilitySetting).
 * Hiện => xác thực vân tay/mã PIN trước; ẩn => không cần
 */
export default function ToggleSalaryButton() {
  const theme = useAppTheme();
  const [hienLuong, setHienLuong] = useAtom(hienLuongAtom);
  const xacThuc = useXacThucKhiHien();

  const onPress = async () => {
    if (hienLuong) {
      setHienLuong(false);
      return;
    }
    if (await xacThuc()) setHienLuong(true);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hienLuong ? 'Ẩn số tiền lương' : 'Hiện số tiền lương'}
      hitSlop={8}
      onPress={onPress}
      className="px-2 active:opacity-60"
    >
      <Ionicon
        name={hienLuong ? 'eye-outline' : 'eye-off-outline'}
        size={22}
        color={theme.PRIMARY}
      />
    </Pressable>
  );
}
