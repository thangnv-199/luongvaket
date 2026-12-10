import { ELOAI_THU_NHAP_KHAC } from './Income.enum';

/** 1 khoản thu nhập ngoài lương (bảng thu_nhap_khac), số tiền thực nhận */
export interface IThuNhapKhac {
  id: number;
  thang: string; // YYYY-MM
  soTien: number; // VNĐ
  loai: ELOAI_THU_NHAP_KHAC;
  noiLamViecId: number | null; // có = thưởng/khác của vị trí đó; null = thu nhập ngoài công ty
  ghiChu: string | null;
  taoLuc: string;
  capNhatLuc: string;
}

/** Payload thêm/sửa thu nhập ngoài lương: có id => sửa */
export type ILuuThuNhapKhacPayload = Omit<IThuNhapKhac, 'id' | 'taoLuc' | 'capNhatLuc'> & {
  id?: number;
};

/** Thu nhập của 1 tháng (VNĐ) */
export interface IThuNhapThang {
  luong: number;
  khac: number;
}

/** Thu nhập theo từng tháng, tính từ mức lương + thu nhập ngoài lương */
export interface IDuLieuThuNhap {
  theoThang: Map<number, IThuNhapThang>; // key = chiSoThang, chỉ tháng có thu nhập
  // Tiền theo công ty (key = tên đã chuẩn hoá) của từng tháng, để thống kê theo công ty
  theoCongTyThang: Map<number, Map<string, number>>;
  luongCongTyThang: Map<number, Map<string, number>>; // như trên nhưng chỉ lương
  tenCongTy: Map<string, string>; // tên chuẩn hoá => tên hiển thị
  thangThieuLuong: number[]; // tháng đã đi làm nhưng chưa có mức lương áp dụng (tăng dần)
  dsNam: number[]; // các năm có thu nhập, mới nhất trước
}

/** 1 cột biểu đồ */
export interface ICotThuNhap {
  nam: number; // năm của cột (cột tháng => năm đang xem)
  nhan: string; // "T1".."T12" hoặc "2025"
  tieuDe: string; // "Tháng 1/2026" hoặc "Năm 2025"
  luong: number;
  khac: number;
}

/** Thu nhập của 1 công ty trong kỳ */
export interface IThuNhapCongTy {
  tenCongTy: string;
  soTien: number;
  phanTram: number; // so với tổng thu nhập kỳ
}

/** 1 lần tăng lương: tổng lương tháng cao hơn tháng có lương liền trước (mọi công ty) */
export interface ILanTangLuong {
  tenCongTy: string; // công ty có lương tăng nhiều nhất trong tháng
  doiCongTy: boolean; // tăng do chuyển sang công ty mới
  thang: string; // YYYY-MM, tháng có mức lương mới
  tu: number;
  den: number;
  phanTram: number;
}

/** Thống kê tăng lương trong kỳ */
export interface IThongKeTangLuong {
  soLanTang: number;
  lonNhat: ILanTangLuong | null;
  // Cả quá trình: tăng trung bình mỗi năm (kép) từ lương đầu tiên tới lương gần nhất.
  // 1 năm: thay đổi từ lương tháng đầu tới tháng cuối có lương trong năm. Không đủ dữ liệu => null
  phanTramTang: number | null;
  luongDau: number | null;
  luongCuoi: number | null;
}

/** Thống kê thu nhập của 1 kỳ (1 năm hoặc toàn bộ) */
export interface IThongKeThuNhap {
  tong: number;
  tongLuong: number;
  tongKhac: number;
  soThangCoThuNhap: number;
  binhQuanThang: number; // tổng / số tháng có thu nhập
  soThangThieuLuong: number;
  // % so với cùng kỳ năm trước (năm nay: so cùng số tháng). Toàn bộ / năm trước không có => null
  soVoiNamTruoc: number | null;
  cot: ICotThuNhap[];
  theoCongTy: IThuNhapCongTy[]; // nhiều nhất trước
  tangLuong: IThongKeTangLuong;
}
