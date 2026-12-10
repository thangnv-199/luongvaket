/** Các lựa chọn thời gian tự khoá (ms rời app rồi quay lại thì phải xác thực lại) */
export const THOI_GIAN_TU_KHOA_OPTIONS = [
  { value: 0, label: 'Ngay lập tức' },
  { value: 30 * 1000, label: '30 giây' },
  { value: 5 * 60 * 1000, label: '5 phút' },
] as const;

export type ThoiGianTuKhoa = (typeof THOI_GIAN_TU_KHOA_OPTIONS)[number]['value'];

export const THOI_GIAN_TU_KHOA_MAC_DINH: ThoiGianTuKhoa = 30 * 1000;

export const laThoiGianTuKhoa = (value: unknown): value is ThoiGianTuKhoa =>
  THOI_GIAN_TU_KHOA_OPTIONS.some((option) => option.value === value);
