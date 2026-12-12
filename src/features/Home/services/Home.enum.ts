import type { IoniconProps } from 'src/components/Icons';

/** Thẻ trên Trang chủ người dùng bật/tắt + xếp thứ tự được (lời chào luôn ở đầu) */
export enum ETHE_TRANG_CHU {
  DAU_TU = 'dau_tu',
  THU_NHAP = 'thu_nhap',
  SU_NGHIEP = 'su_nghiep',
  HOAT_DONG = 'hoat_dong',
  VIEC_CAN_CHU_Y = 'viec_can_chu_y',
}

/** Thứ tự mặc định */
export const DS_THE_TRANG_CHU = [
  ETHE_TRANG_CHU.DAU_TU,
  ETHE_TRANG_CHU.THU_NHAP,
  ETHE_TRANG_CHU.SU_NGHIEP,
  ETHE_TRANG_CHU.HOAT_DONG,
  ETHE_TRANG_CHU.VIEC_CAN_CHU_Y,
];

export const CAU_HINH_THE_TRANG_CHU: Record<
  ETHE_TRANG_CHU,
  { ten: string; moTa: string; icon: IoniconProps['name'] }
> = {
  [ETHE_TRANG_CHU.DAU_TU]: {
    ten: 'Đầu tư',
    moTa: 'Số lượng đang giữ, số tiền đã đầu tư từng danh mục',
    icon: 'trending-up-outline',
  },
  [ETHE_TRANG_CHU.THU_NHAP]: {
    ten: 'Thu nhập',
    moTa: 'Thu nhập tháng này, từ đầu năm và đếm ngược ngày nhận lương',
    icon: 'wallet-outline',
  },
  [ETHE_TRANG_CHU.SU_NGHIEP]: {
    ten: 'Sự nghiệp',
    moTa: 'Vị trí đang làm, mốc sắp tới, mốc gần đây',
    icon: 'briefcase-outline',
  },
  [ETHE_TRANG_CHU.HOAT_DONG]: {
    ten: 'Hoạt động gần đây',
    moTa: 'Giao dịch, lương, thu nhập, mốc vừa thêm',
    icon: 'time-outline',
  },
  [ETHE_TRANG_CHU.VIEC_CAN_CHU_Y]: {
    ten: 'Việc cần chú ý',
    moTa: 'BHXH, tháng thiếu lương, giá, sao lưu...',
    icon: 'notifications-outline',
  },
};
