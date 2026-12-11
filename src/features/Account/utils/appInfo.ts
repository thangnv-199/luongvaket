import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { PHIEN_BAN_DU_LIEU } from 'src/configs/database';
import { APP_NAME } from 'src/constants';
import { formatDungLuong } from './index';

export interface IDongThongTin {
  nhan: string;
  giaTri: string;
}

/** Bản dev/staging (applicationId/bundle id có hậu tố flavor) => tên môi trường, bản chính thức => null */
export const moiTruongThuNghiem = (): string | null => {
  const hauTo = DeviceInfo.getBundleId().split('.').pop();
  return hauTo === 'development' || hauTo === 'staging' ? hauTo : null;
};

/** Thông tin kỹ thuật để hiển thị và gửi kèm khi báo lỗi */
export const layThongTinKyThuat = (dungLuongDuLieu?: number): IDongThongTin[] => [
  { nhan: 'Phiên bản', giaTri: `${DeviceInfo.getVersion()} (${DeviceInfo.getBuildNumber()})` },
  { nhan: 'Mã ứng dụng', giaTri: DeviceInfo.getBundleId() },
  { nhan: 'Phiên bản dữ liệu', giaTri: String(PHIEN_BAN_DU_LIEU) },
  {
    nhan: 'Dung lượng dữ liệu',
    giaTri: dungLuongDuLieu === undefined ? '…' : formatDungLuong(dungLuongDuLieu),
  },
  { nhan: 'Thiết bị', giaTri: `${DeviceInfo.getBrand()} ${DeviceInfo.getModel()}` },
  {
    nhan: 'Hệ điều hành',
    giaTri: `${Platform.OS === 'ios' ? 'iOS' : 'Android'} ${DeviceInfo.getSystemVersion()}`,
  },
];

/** Thông tin kỹ thuật dạng văn bản (chia sẻ, đính vào email góp ý) */
export const thongTinKyThuatDangChu = (ds: IDongThongTin[]) =>
  [APP_NAME, ...ds.map((dong) => `${dong.nhan}: ${dong.giaTri}`)].join('\n');
