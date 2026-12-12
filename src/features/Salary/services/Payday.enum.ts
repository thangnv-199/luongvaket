/** Ngày nhận lương rơi vào thứ Bảy / Chủ nhật thì nhận lúc nào (lưu AsyncStorage dạng chuỗi) */
export enum ECUOI_TUAN_LUONG {
  GIU = 'giu',
  TRUOC = 'truoc', // thứ Sáu liền trước
  SAU = 'sau', // thứ Hai liền sau
}

export const CUOI_TUAN_LUONG_LABEL: Record<ECUOI_TUAN_LUONG, string> = {
  [ECUOI_TUAN_LUONG.GIU]: 'Giữ nguyên',
  [ECUOI_TUAN_LUONG.TRUOC]: 'Nhận sớm (thứ Sáu)',
  [ECUOI_TUAN_LUONG.SAU]: 'Nhận muộn (thứ Hai)',
};

export const DS_CUOI_TUAN_LUONG = Object.values(ECUOI_TUAN_LUONG);

/** Giá trị ngày = 0 nghĩa là ngày cuối tháng */
export const NGAY_CUOI_THANG = 0;

/**
 * Cấu hình ngày nhận lương hằng tháng (tab Tài khoản › Tính toán). ngay: 1–31 (tháng ngắn hơn =>
 * ngày cuối tháng), NGAY_CUOI_THANG = cuối tháng, null = chưa đặt
 */
export interface ICauHinhNgayLuong {
  ngay: number | null;
  cuoiTuan: ECUOI_TUAN_LUONG;
}
