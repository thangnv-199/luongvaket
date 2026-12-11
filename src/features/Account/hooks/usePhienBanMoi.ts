import { useAtom } from 'jotai';
import { useCallback } from 'react';
import DeviceInfo from 'react-native-device-info';
import { LICH_SU_PHIEN_BAN, phienBanDaXemAtom } from '../services';

/**
 * @hook
 * @description Bản đang dùng có ghi chú trong Có gì mới mà người dùng chưa mở xem => coMoi (hiện
 * chấm "Mới" ở menu Thông tin ứng dụng). danhDauDaXem gọi khi mở màn Có gì mới
 */
export default function usePhienBanMoi() {
  const [daXem, setDaXem] = useAtom(phienBanDaXemAtom);
  const hienTai = DeviceInfo.getVersion();

  const coMoi =
    daXem !== undefined &&
    daXem !== hienTai &&
    LICH_SU_PHIEN_BAN.some((item) => item.phienBan === hienTai);

  const danhDauDaXem = useCallback(() => setDaXem(hienTai), [hienTai, setDaXem]);

  return { coMoi, danhDauDaXem };
}
