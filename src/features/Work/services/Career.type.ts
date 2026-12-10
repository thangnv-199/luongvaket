import { ELOAI_MOC_SU_NGHIEP, ELOAI_MOC_TU_THEM, ENHOM_MOC_SU_NGHIEP } from './Career.enum';

/** 1 mốc sự nghiệp tự thêm (bảng moc_su_nghiep) */
export interface IMocTuThem {
  id: number;
  thang: string; // YYYY-MM
  tieuDe: string;
  loai: ELOAI_MOC_TU_THEM;
  noiLamViecId: number | null; // gắn với nơi làm việc (tuỳ chọn)
  moTa: string | null;
  taoLuc: string;
  capNhatLuc: string;
}

/** Payload thêm/sửa mốc tự thêm: có id => sửa */
export type ILuuMocTuThemPayload = Omit<IMocTuThem, 'id' | 'taoLuc' | 'capNhatLuc'> & {
  id?: number;
};

/** Bấm vào mốc => mở form tương ứng */
export type IDichMocSuNghiep =
  | { manHinh: 'noiLamViec'; noiLamViecId: number }
  | { manHinh: 'mucLuong'; noiLamViecId: number; mucLuongId: number }
  | { manHinh: 'thuNhapKhac'; thuNhapKhacId: number }
  | { manHinh: 'mocTuThem'; mocId: number };

/** 1 mốc trên Timeline sự nghiệp */
export interface IMocSuNghiep {
  key: string;
  loai: ELOAI_MOC_SU_NGHIEP;
  nhom: ENHOM_MOC_SU_NGHIEP;
  thang: string; // YYYY-MM
  tieuDe: string; // không chứa số tiền (số tiền ở soTien, ẩn/hiện theo nút mắt)
  moTa: string | null;
  phanTram: number | null; // % thay đổi lương (nếu có)
  soTien: number | null; // tiền thưởng (nếu có)
  loaiTuThem: ELOAI_MOC_TU_THEM | null;
  dich: IDichMocSuNghiep | null;
}

/** 1 đoạn trên dải thời gian: 1 công ty liền mạch */
export interface IDoanCongTy {
  tenCongTy: string;
  dau: number; // chiSoThang
  cuoi: number; // chiSoThang, đang làm => tháng hiện tại
  dangLam: boolean;
}

/** Tổng quan sự nghiệp */
export interface ITomTatSuNghiep {
  tongSoThang: number;
  soCongTy: number;
  soLanDoiViTri: number;
  soLanTangLuong: number; // mức lương mới cao hơn (cùng vị trí, đổi vị trí, đổi công ty)
  luongDau: number | null;
  luongHienTai: number | null; // đã nghỉ hết => mức gần nhất
  heSoLuong: number | null; // luongHienTai / luongDau
  tangTrungBinhNam: number | null; // % tăng kép mỗi năm, cần >= 12 tháng giữa 2 mức
  lauNhat: { tenCongTy: string; soThang: number } | null;
  trungBinhMoiCongTy: number; // tháng
  dsDoan: IDoanCongTy[]; // cũ nhất trước
}
