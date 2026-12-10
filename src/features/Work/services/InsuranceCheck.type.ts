import { ELOAI_VAN_DE_BHXH, EMUC_DO_VAN_DE } from './InsuranceCheck.enum';
import { EVUNG_LUONG } from './SocialInsurance.enum';

interface IVanDeChung {
  key: string; // ổn định theo nội dung, dùng để đánh dấu bỏ qua
  mucDo: EMUC_DO_VAN_DE;
}

/** Khoảng tháng (YYYY-MM, tính cả 2 đầu) */
interface IKhoangThang {
  tu: string;
  den: string;
  soThang: number;
}

/** Đi làm nhưng không đóng / khoảng trống đầu công việc (có thể thử việc) */
export interface IVanDeKhongDong extends IVanDeChung, IKhoangThang {
  loai: ELOAI_VAN_DE_BHXH.KHONG_DONG | ELOAI_VAN_DE_BHXH.THU_VIEC;
  tenCongTy: string;
  noiLamViecId: number;
  ganDay: boolean; // khoảng trống ngắn ở các tháng gần đây (có thể chưa cập nhật)
}

/** Mức đóng thấp hơn lương tối thiểu vùng */
export interface IVanDeDuoiToiThieu extends IVanDeChung, IKhoangThang {
  loai: ELOAI_VAN_DE_BHXH.DUOI_TOI_THIEU;
  quaTrinhDongId: number;
  donVi: string;
  mucDong: number; // thấp nhất trong khoảng
  mucToiThieu: number; // cao nhất trong khoảng
  vung: EVUNG_LUONG;
}

/** Đã nghỉ việc nhưng quá trình đóng vẫn tiếp tục */
export interface IVanDeChuaBaoGiam extends IVanDeChung {
  loai: ELOAI_VAN_DE_BHXH.CHUA_BAO_GIAM;
  quaTrinhDongId: number;
  donVi: string;
  thangNghi: string; // YYYY-MM, tháng cuối làm ở công ty
  ketThucDong: string | null; // YYYY-MM, null = đang đóng
}

/** Mức đóng thấp hơn nhiều so với lương gross ước tính từ lương thực nhận */
export interface IVanDeDongThap extends IVanDeChung, IKhoangThang {
  loai: ELOAI_VAN_DE_BHXH.DONG_THAP;
  quaTrinhDongId: number;
  donVi: string;
  mucDong: number; // tháng cuối của khoảng
  grossUocTinh: number; // tháng cuối của khoảng
  tyLe: number; // % mức đóng / gross (cả khoảng, đã áp trần)
  chenhLechMoiThang: number; // tiền đóng vào quỹ (2 bên) ít hơn mỗi tháng, bình quân
}

export interface IVanDeThieuMucDong extends IVanDeChung {
  loai: ELOAI_VAN_DE_BHXH.THIEU_MUC_DONG;
  soThang: number;
}

export interface IVanDeChuaCoMaSo extends IVanDeChung {
  loai: ELOAI_VAN_DE_BHXH.CHUA_CO_MA_SO;
}

export interface IVanDeTheBhyt extends IVanDeChung {
  loai: ELOAI_VAN_DE_BHXH.THE_BHYT;
  hanThe: string; // YYYY-MM-DD
  hetHan: boolean;
  soNgayCon: number;
}

export type IVanDeBhxh =
  | IVanDeKhongDong
  | IVanDeDuoiToiThieu
  | IVanDeChuaBaoGiam
  | IVanDeDongThap
  | IVanDeThieuMucDong
  | IVanDeChuaCoMaSo
  | IVanDeTheBhyt;

/** Kết quả kiểm tra quyền lợi BHXH */
export interface IKetQuaKiemTraBhxh {
  duDuLieu: boolean; // có nơi làm việc + quá trình đóng
  dsVanDe: IVanDeBhxh[]; // theo mức độ, mới nhất trước
  // Lương hưu ước tính hiện tại vs nếu các khoảng đóng thấp được đóng đúng theo lương gross.
  // Không có ngày sinh/giới tính, không có vấn đề đóng thấp, không chênh => null
  luongHuu: { hienTai: number; neuDongDu: number } | null;
}
