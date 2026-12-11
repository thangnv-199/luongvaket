import { Platform } from 'react-native';
import * as Keychain from 'react-native-keychain';
import { APP_NAME } from 'src/constants';

/**
 * Khoá app bằng vân tay/khuôn mặt (cho phép dùng mã PIN của máy thay thế), dùng react-native-keychain:
 * lưu 1 giá trị đánh dấu có accessControl sinh trắc học => đọc lại phải xác thực (hệ thống tự hiện hộp thoại).
 * Có giá trị đánh dấu = đang bật khoá.
 */
const SERVICE = 'luongket_app_lock';
const ACCESS_CONTROL = Keychain.ACCESS_CONTROL.BIOMETRY_ANY_OR_DEVICE_PASSCODE;

/** Kết quả xác thực: unavailable = máy không còn khoá màn hình/khoá bị vô hiệu => không thể xác thực nữa */
export type AppLockAuthResult = 'success' | 'cancel' | 'unavailable';

//Đang bật khoá app không (không hiện hộp thoại)
export const isAppLockEnabled = () => Keychain.hasGenericPassword({ service: SERVICE });

//Máy có đặt khoá màn hình (PIN/mật khẩu/hình vẽ) không: bắt buộc để bật khoá app
export const isAppLockAvailable = () => Keychain.isPasscodeAuthAvailable();

//Loại sinh trắc học máy hỗ trợ (vân tay, khuôn mặt...), null nếu không có/chưa đăng ký
export const getBiometryType = () => Keychain.getSupportedBiometryType();

//Xác thực: hiện hộp thoại vân tay/khuôn mặt/mã PIN của hệ thống
export const authenticateAppLock = async (
  title = `Mở khoá ${APP_NAME}`
): Promise<AppLockAuthResult> => {
  try {
    const result = await Keychain.getGenericPassword({
      service: SERVICE,
      accessControl: ACCESS_CONTROL,
      authenticationPrompt: { title, cancel: 'Huỷ' },
    });
    return result ? 'success' : 'unavailable';
  } catch (error: any) {
    const code = error?.code;
    if (
      code === Keychain.ERROR_CODE.PASSCODE_NOT_SET ||
      code === Keychain.ERROR_CODE.AUTH_INVALIDATED
    ) {
      return 'unavailable';
    }
    return 'cancel';
  }
};

//Bật khoá: lưu giá trị đánh dấu, người dùng phải xác thực được 1 lần (huỷ => không bật)
export const enableAppLock = async (): Promise<boolean> => {
  try {
    // Android: ghi với khoá có xác thực => hệ thống tự hiện hộp thoại ngay lúc ghi
    await Keychain.setGenericPassword('appLock', '1', {
      service: SERVICE,
      accessControl: ACCESS_CONTROL,
      accessible: Keychain.ACCESSIBLE.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY, //iOS: tự xoá khi bỏ mã khoá máy
      authenticationPrompt: { title: 'Xác nhận bật khoá', cancel: 'Huỷ' },
    });
  } catch {
    return false;
  }
  if (Platform.OS === 'android') return true;

  // iOS: ghi không hỏi xác thực => xác thực thử 1 lần
  const result = await authenticateAppLock('Xác nhận bật khoá');
  if (result !== 'success') await disableAppLock();
  return result === 'success';
};

//Tắt khoá: không cần xác thực ở đây (UI gọi authenticateAppLock trước)
export const disableAppLock = () => Keychain.resetGenericPassword({ service: SERVICE });

/** Giá trị đánh dấu riêng cho xác thực trước khi hiện thông tin nhạy cảm (độc lập với khoá app) */
const SERVICE_XAC_THUC = 'luongket_xac_thuc';

/**
 * Xác thực vân tay/khuôn mặt/mã PIN của máy trước thao tác nhạy cảm (vd. hiện số tiền lương),
 * dùng được cả khi chưa bật khoá app: lần đầu ghi 1 giá trị đánh dấu có accessControl sinh trắc
 * (Android hỏi xác thực ngay lúc ghi), các lần sau đọc lại => hệ thống hiện hộp thoại.
 * Máy chưa đặt khoá màn hình => 'unavailable' (không có cách xác thực)
 */
export const xacThucThietBi = async (title: string): Promise<AppLockAuthResult> => {
  if (!(await isAppLockAvailable())) return 'unavailable';
  const authenticationPrompt = { title, cancel: 'Huỷ' };

  const ghiDanhDau = async () => {
    await Keychain.setGenericPassword('xacThuc', '1', {
      service: SERVICE_XAC_THUC,
      accessControl: ACCESS_CONTROL,
      accessible: Keychain.ACCESSIBLE.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
      authenticationPrompt,
    });
  };
  const docDanhDau = async () =>
    !!(await Keychain.getGenericPassword({
      service: SERVICE_XAC_THUC,
      accessControl: ACCESS_CONTROL,
      authenticationPrompt,
    }));

  try {
    if (await Keychain.hasGenericPassword({ service: SERVICE_XAC_THUC })) {
      return (await docDanhDau()) ? 'success' : 'cancel';
    }
    await ghiDanhDau();
    // Android: ghi đã hỏi xác thực. iOS: ghi không hỏi => đọc lại để hỏi
    if (Platform.OS === 'android') return 'success';
    return (await docDanhDau()) ? 'success' : 'cancel';
  } catch (error: any) {
    if (error?.code === Keychain.ERROR_CODE.AUTH_INVALIDATED) {
      // Đổi/thêm vân tay => khoá cũ bị vô hiệu: xoá đánh dấu, lần bấm sau tạo lại
      await Keychain.resetGenericPassword({ service: SERVICE_XAC_THUC });
    }
    if (error?.code === Keychain.ERROR_CODE.PASSCODE_NOT_SET) return 'unavailable';
    return 'cancel';
  }
};

let soTacVuHeThong = 0;

/**
 * Chạy thao tác mở màn hình của hệ thống (chọn/lưu file...): app vào nền trong lúc đó nhưng
 * người dùng vẫn đang thao tác => không tính là rời app (không tự khoá khi quay về)
 */
export const chayKhongTuKhoa = async <T>(thaoTac: () => Promise<T>): Promise<T> => {
  soTacVuHeThong += 1;
  try {
    return await thaoTac();
  } finally {
    soTacVuHeThong -= 1;
  }
};

/** Đang chạy thao tác của chayKhongTuKhoa */
export const dangChayKhongTuKhoa = () => soTacVuHeThong > 0;

/**
 * Đang bật khoá app => xác thực vân tay/mã PIN trước thao tác nhạy cảm (sao lưu/khôi phục, xuất
 * dữ liệu). Không bật / máy không còn khoá màn hình => cho qua. Huỷ => false
 */
export const xacThucNeuBatKhoa = async (tieuDe: string) =>
  !(await isAppLockEnabled()) || (await authenticateAppLock(tieuDe)) !== 'cancel';
