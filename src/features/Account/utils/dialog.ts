import { Alert } from 'react-native';
import RNRestart from 'react-native-restart';

/** Hộp thoại xác nhận thao tác nguy hiểm (nút đỏ). Huỷ => false */
export const xacNhan = (tieuDe: string, noiDung: string, nhanNut: string) =>
  new Promise<boolean>((resolve) =>
    Alert.alert(tieuDe, noiDung, [
      { text: 'Huỷ', style: 'cancel', onPress: () => resolve(false) },
      { text: nhanNut, style: 'destructive', onPress: () => resolve(true) },
    ])
  );

/** Báo xong rồi khởi động lại để mọi màn hình, cài đặt đọc lại dữ liệu mới */
export const khoiDongLai = (thongBao: string) =>
  Alert.alert(thongBao, 'Ứng dụng sẽ khởi động lại để áp dụng dữ liệu.', [
    { text: 'OK', onPress: () => RNRestart.restart() },
  ]);
