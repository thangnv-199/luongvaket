import type { ETHE_TRANG_CHU } from './Home.enum';

/** Bố cục Trang chủ: thứ tự đủ mọi thẻ (kể cả đang ẩn) + thẻ đang ẩn */
export interface ICauHinhTrangChu {
  thuTu: ETHE_TRANG_CHU[];
  an: ETHE_TRANG_CHU[];
}
