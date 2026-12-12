// Hàm thuần của Trang chủ (không kéo theo SQLite) để test được: __tests__/homeUtils.test.ts
import { DS_THE_TRANG_CHU, ETHE_TRANG_CHU } from '../services/Home.enum';
import type { ICauHinhTrangChu } from '../services/Home.type';

const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/** Tên gọi = chữ cuối của họ tên: "Nguyễn Văn Thắng" => "Thắng". Trống => null */
export const tenGoi = (hoTen?: string | null) => {
  const tu = hoTen?.trim().split(/\s+/).filter(Boolean) ?? [];
  return tu.length ? tu[tu.length - 1] : null;
};

export type TBuoi = 'sang' | 'trua' | 'chieu' | 'toi';

/** Buổi trong ngày theo giờ: 5h-11h sáng, 11h-13h trưa, 13h-18h chiều, còn lại tối */
export const buoiTrongNgay = (gio: number): TBuoi => {
  if (gio >= 5 && gio < 11) return 'sang';
  if (gio >= 11 && gio < 13) return 'trua';
  if (gio >= 13 && gio < 18) return 'chieu';
  return 'toi';
};

const TEN_BUOI: Record<TBuoi, string> = { sang: 'sáng', trua: 'trưa', chieu: 'chiều', toi: 'tối' };

/** Lời chào theo buổi: "Chào buổi sáng" */
export const loiChao = (gio: number) => `Chào buổi ${TEN_BUOI[buoiTrongNgay(gio)]}`;

/** Chữ cái trên avatar = chữ cái đầu của tên gọi, viết hoa: "Nguyễn Văn Thắng" => "T". Trống => null */
export const chuCaiAvatar = (hoTen?: string | null) =>
  tenGoi(hoTen)?.charAt(0).toLocaleUpperCase('vi') ?? null;
/** "Thứ Bảy, 12/12/2026" */
export const formatNgayDuong = (ngay: Date) =>
  `${THU[ngay.getDay()]}, ${String(ngay.getDate()).padStart(2, '0')}/${String(
    ngay.getMonth() + 1
  ).padStart(2, '0')}/${ngay.getFullYear()}`;

/** "16:05" */
export const formatGioPhut = (luc: Date) =>
  `${String(luc.getHours()).padStart(2, '0')}:${String(luc.getMinutes()).padStart(2, '0')}`;

/**
 * Bố cục Trang chủ đã lưu => hợp lệ: thứ tự đủ mọi thẻ không trùng (thẻ lạ bỏ, thẻ chưa có nối cuối
 * theo DS_THE_TRANG_CHU), thẻ ẩn chỉ giữ thẻ hợp lệ. Không đọc được => mặc định (hiện hết)
 */
export const chuanHoaCauHinhTrangChu = (value: unknown): ICauHinhTrangChu => {
  const hopLe = (ds: unknown): ETHE_TRANG_CHU[] =>
    Array.isArray(ds)
      ? (ds.filter(
          (the, index) => DS_THE_TRANG_CHU.includes(the) && ds.indexOf(the) === index
        ) as ETHE_TRANG_CHU[])
      : [];
  const obj = (value && typeof value === 'object' ? value : {}) as Partial<
    Record<keyof ICauHinhTrangChu, unknown>
  >;
  const daLuu = hopLe(obj.thuTu);
  return {
    thuTu: [...daLuu, ...DS_THE_TRANG_CHU.filter((the) => !daLuu.includes(the))],
    an: DS_THE_TRANG_CHU.filter((the) => hopLe(obj.an).includes(the)),
  };
};

/** "Thứ Ba, 15/12" (không có năm) */
export const formatThuNgayThang = (ngay: Date) =>
  `${THU[ngay.getDay()]}, ${String(ngay.getDate()).padStart(2, '0')}/${String(
    ngay.getMonth() + 1
  ).padStart(2, '0')}`;

/** Câu đếm ngược ngày nhận lương: 0 => hôm nay, 1 => ngày mai, còn lại "Còn N ngày" */
export const loiDemNguocLuong = (conNgay: number) =>
  conNgay <= 0
    ? 'Hôm nay là ngày nhận lương 🎉'
    : conNgay === 1
    ? 'Ngày mai nhận lương'
    : `Còn ${conNgay} ngày nữa nhận lương`;
