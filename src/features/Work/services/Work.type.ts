import { EHINH_THUC_LAM_VIEC } from './Work.enum';

/** 1 vị trí ở 1 công ty (bảng noi_lam_viec). Trường không nhập = null */
export interface INoiLamViec {
  id: number;
  tenCongTy: string;
  chucDanh: string;
  hinhThuc: EHINH_THUC_LAM_VIEC | null;
  diaDiem: string | null;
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
