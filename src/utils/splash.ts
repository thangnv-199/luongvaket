import BootSplash from 'react-native-bootsplash';

/** Việc phải xong trước khi ẩn splash */
type ViecKhoiDong = 'dieuHuong' | 'khoaApp';

const dangCho = new Set<ViecKhoiDong>(['dieuHuong', 'khoaApp']);
let daAn = false;

const anSplash = () => {
  if (daAn) return;
  daAn = true;
  BootSplash.hide({ fade: true }).catch(() => undefined);
};

// Phòng khi có lỗi khiến một việc không bao giờ báo xong: không để kẹt ở splash
const THOI_GIAN_TOI_DA = 5000;
setTimeout(anSplash, THOI_GIAN_TOI_DA);

/**
 * @description Báo một việc khởi động đã xong; xong hết thì ẩn splash (react-native-bootsplash, mờ dần).
 * - `dieuHuong`: NavigationContainer sẵn sàng (src/Main.tsx)
 * - `khoaApp`: đã biết có bật khoá vân tay không (src/features/AppLock), tránh lộ lớp phủ trống
 */
export const baoXongKhoiDong = (viec: ViecKhoiDong) => {
  dangCho.delete(viec);
  if (dangCho.size === 0) anSplash();
};
