import { EVUNG_LUONG } from './SocialInsurance.enum';
import { EHINH_THUC_LAM_VIEC } from './Salary.enum';

/** 1 vị trí ở 1 công ty (bảng noi_lam_viec). Trường không nhập = null */
export interface INoiLamViec {
  id: number;
  tenCongTy: string;
  chucDanh: string;
  hinhThuc: EHINH_THUC_LAM_VIEC | null;
  diaDiem: string | null;
  vungLuong: EVUNG_LUONG | null; // null = theo vùng chung
  batDau: string; // YYYY-MM
  ketThuc: string | null; // YYYY-MM, null = đang làm
  moTa: string | null;
  ghiChu: string | null;
  taoLuc: string;
  capNhatLuc: string;
}

/** Payload thêm/sửa nơi làm việc: có id => sửa */
export type ILuuNoiLamViecPayload = Omit<INoiLamViec, 'id' | 'taoLuc' | 'capNhatLuc'> & {
  id?: number;
};

/** Các vị trí liền nhau cùng 1 công ty (gộp để hiển thị) */
export interface INhomCongTy {
  tenCongTy: string;
  viTri: INoiLamViec[]; // mới nhất trước
  soThang: number; // tổng số tháng làm ở công ty (không tính trùng)
  dangLam: boolean;
}

/** Tóm tắt quá trình làm việc */
export interface ITomTatCongViec {
  tongSoThang: number; // không tính trùng các khoảng làm song song
  soCongTy: number;
  lauNhat: { tenCongTy: string; soThang: number } | null;
  hienTai: INoiLamViec[];
}

/** 1 mức lương của 1 vị trí (bảng muc_luong), áp dụng từ tuThang tới lần thay đổi sau */
export interface IMucLuong {
  id: number;
  noiLamViecId: number;
  tuThang: string; // YYYY-MM
  soTien: number; // VNĐ/tháng
  ghiChu: string | null;
  taoLuc: string;
}

/** Payload thêm/sửa mức lương: có id => sửa */
export type ILuuMucLuongPayload = Omit<IMucLuong, 'id' | 'taoLuc'> & { id?: number };

/** Tóm tắt lương: mức hiện tại + % tăng so với mức đầu tiên */
export interface ITomTatLuong {
  hienTai: IMucLuong | null;
  phanTramTang: number | null;
}
