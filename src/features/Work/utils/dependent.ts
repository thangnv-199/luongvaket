import moment from 'moment';
import { DATE_ISO_FORMAT, MONTH_ISO_FORMAT } from 'src/constants';
// Chỉ import type (không kéo theo SQLite) để test được thuần JS
import type { IKhoangPhuThuoc } from '../services/Dependent.type';
import { GIAM_TRU_GIA_CANH } from '../services/Tax.enum';

/** Trạng thái giảm trừ của 1 người phụ thuộc tại 1 tháng */
export type ITrangThaiPhuThuoc = 'dangGiamTru' | 'chuaBatDau' | 'daKetThuc';

/** Trạng thái tại tháng (YYYY-MM). So sánh chuỗi YYYY-MM đúng thứ tự thời gian */
export const trangThaiPhuThuoc = (item: IKhoangPhuThuoc, thang: string): ITrangThaiPhuThuoc => {
  if (item.tuThang > thang) return 'chuaBatDau';
  if (item.denThang && item.denThang < thang) return 'daKetThuc';
  return 'dangGiamTru';
};

/** Số người phụ thuộc được giảm trừ trong tháng (YYYY-MM), tính cả tháng bắt đầu và kết thúc */
export const soNguoiPhuThuocTaiThang = (ds: IKhoangPhuThuoc[], thang: string) =>
  ds.filter((item) => trangThaiPhuThuoc(item, thang) === 'dangGiamTru').length;

/**
 * Tháng cuối con còn dưới `tuoi` tuổi (tính đủ theo tháng) = tháng trước tháng sinh nhật thứ `tuoi`.
 * Sinh 15/05/2010, 18 tuổi => 2028-04. Ngày sinh ISO (YYYY-MM-DD), không hợp lệ => null
 */
export const thangCuoiDuoiTuoi = (ngaySinh: string, tuoi: number) => {
  const ngay = moment(ngaySinh, DATE_ISO_FORMAT, true);
  if (!ngay.isValid()) return null;
  return ngay.add(tuoi, 'years').subtract(1, 'month').format(MONTH_ISO_FORMAT);
};

/** Mức giảm trừ cho mỗi người phụ thuộc trong tháng (YYYY-MM) */
export const mucGiamTruMoiNguoi = (thang: string) => {
  let muc = GIAM_TRU_GIA_CANH[0].nguoiPhuThuoc;
  GIAM_TRU_GIA_CANH.forEach((item) => {
    if (item.tuThang <= thang) muc = item.nguoiPhuThuoc;
  });
  return muc;
};
