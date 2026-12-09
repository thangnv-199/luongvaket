/** Hình thức làm việc (lưu trong SQLite dạng chuỗi) */
export enum EHINH_THUC_LAM_VIEC {
  TOAN_THOI_GIAN = 'toan_thoi_gian',
  BAN_THOI_GIAN = 'ban_thoi_gian',
  FREELANCE = 'freelance',
  THUC_TAP = 'thuc_tap',
}

export const HINH_THUC_LAM_VIEC_LABEL: Record<EHINH_THUC_LAM_VIEC, string> = {
  [EHINH_THUC_LAM_VIEC.TOAN_THOI_GIAN]: 'Toàn thời gian',
  [EHINH_THUC_LAM_VIEC.BAN_THOI_GIAN]: 'Bán thời gian',
  [EHINH_THUC_LAM_VIEC.FREELANCE]: 'Freelance',
  [EHINH_THUC_LAM_VIEC.THUC_TAP]: 'Thực tập',
};
