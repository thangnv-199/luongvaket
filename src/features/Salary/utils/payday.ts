// Ngày nhận lương: chỉ import hằng số (không kéo theo SQLite) để test được, __tests__/paydayUtils.test.ts
import { ECUOI_TUAN_LUONG, ICauHinhNgayLuong, NGAY_CUOI_THANG } from '../services/Payday.enum';

const MAC_DINH: ICauHinhNgayLuong = { ngay: null, cuoiTuan: ECUOI_TUAN_LUONG.GIU };

/** Giá trị đã lưu => hợp lệ, sai => chưa đặt */
export const chuanHoaNgayLuong = (value: unknown): ICauHinhNgayLuong => {
  if (!value || typeof value !== 'object') return MAC_DINH;
  const { ngay, cuoiTuan } = value as Partial<Record<keyof ICauHinhNgayLuong, unknown>>;
  return {
    ngay:
      typeof ngay === 'number' && Number.isInteger(ngay) && ngay >= NGAY_CUOI_THANG && ngay <= 31
        ? ngay
        : null,
    cuoiTuan: Object.values(ECUOI_TUAN_LUONG).includes(cuoiTuan as ECUOI_TUAN_LUONG)
      ? (cuoiTuan as ECUOI_TUAN_LUONG)
      : ECUOI_TUAN_LUONG.GIU,
  };
};

/** Nhãn ngày đã chọn: "Ngày 10", "Cuối tháng", "Chưa đặt" */
export const nhanNgayLuong = (ngay: number | null) =>
  ngay === null ? 'Chưa đặt' : ngay === NGAY_CUOI_THANG ? 'Cuối tháng' : `Ngày ${ngay}`;

/** Ngày nhận lương của 1 tháng (thang 0–11, tràn năm tự xử lý), đã áp quy tắc cuối tuần */
export const ngayLuongCuaThang = (
  cauHinh: ICauHinhNgayLuong & { ngay: number },
  nam: number,
  thang: number
) => {
  const soNgay = new Date(nam, thang + 1, 0).getDate();
  const ngay = cauHinh.ngay === NGAY_CUOI_THANG ? soNgay : Math.min(cauHinh.ngay, soNgay);
  const ketQua = new Date(nam, thang, ngay);
  const thu = ketQua.getDay(); // 0 CN, 6 T7
  if (thu === 0 || thu === 6) {
    if (cauHinh.cuoiTuan === ECUOI_TUAN_LUONG.TRUOC) ketQua.setDate(ngay - (thu === 6 ? 1 : 2));
    if (cauHinh.cuoiTuan === ECUOI_TUAN_LUONG.SAU) ketQua.setDate(ngay + (thu === 6 ? 2 : 1));
  }
  return ketQua;
};

const MOT_NGAY = 86400000;
const soNgayGiua = (tu: Date, den: Date) =>
  Math.round(
    (new Date(den.getFullYear(), den.getMonth(), den.getDate()).getTime() -
      new Date(tu.getFullYear(), tu.getMonth(), tu.getDate()).getTime()) /
      MOT_NGAY
  );

export interface IKyNhanLuong {
  /** Lần nhận lương gần nhất trước hôm nay */
  truoc: Date;
  /** Lần nhận lương tới (hôm nay nếu hôm nay là ngày nhận) */
  toi: Date;
  /** Số ngày tới lần nhận lương (0 = hôm nay) */
  conNgay: number;
  /** Đã qua bao nhiêu phần của kỳ lương (0..1) */
  tienDo: number;
}

/** Kỳ lương chứa hôm nay. Chưa đặt ngày nhận lương => null */
export const kyNhanLuong = (
  cauHinh: ICauHinhNgayLuong,
  homNay: Date = new Date()
): IKyNhanLuong | null => {
  if (cauHinh.ngay === null) return null;
  const cauHinhDat = { ...cauHinh, ngay: cauHinh.ngay };
  const dsNgay = [-2, -1, 0, 1, 2].map((lech) =>
    ngayLuongCuaThang(cauHinhDat, homNay.getFullYear(), homNay.getMonth() + lech)
  );
  const viTri = dsNgay.findIndex((ngay) => soNgayGiua(homNay, ngay) >= 0);
  const toi = dsNgay[viTri];
  const truoc = dsNgay[viTri - 1];
  const conNgay = soNgayGiua(homNay, toi);
  const doDai = soNgayGiua(truoc, toi);
  return {
    truoc,
    toi,
    conNgay,
    tienDo: doDai > 0 ? Math.min(1, Math.max(0, (doDai - conNgay) / doDai)) : 1,
  };
};
