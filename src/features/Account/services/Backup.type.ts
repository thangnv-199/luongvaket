import type { Scalar } from '@op-engineering/op-sqlite';

/** 1 dòng dữ liệu của 1 bảng */
export type IDongDuLieu = Record<string, Scalar>;

/** Thông tin chung của bản sao lưu (không mã hoá, để xem trước; được xác thực cùng phần mã hoá) */
export interface IThongTinSaoLuu {
  taoLuc: string; // ISO 8601
  phienBanApp: string;
  phienBanDuLieu: number; // PRAGMA user_version lúc sao lưu
  thietBi: string;
  soBanGhi: Record<string, number>; // tên bảng => số dòng
  /** Sao lưu một phần: các nhóm có trong file (ENHOM_DU_LIEU). Không có => toàn bộ */
  dsNhom?: string[];
}

/** Nội dung sao lưu: dữ liệu SQLite + cài đặt */
export interface INoiDungSaoLuu {
  duLieu: Record<string, IDongDuLieu[]>; // tên bảng => các dòng
  caiDat: Record<string, unknown>; // key AsyncStorage / chế độ giao diện => giá trị
}

/** Tham số mã hoá (AES-256-GCM, khoá từ mật khẩu bằng scrypt) */
export interface IMaHoaSaoLuu {
  thuatToan: 'AES-256-GCM';
  kdf: 'scrypt';
  N: number;
  r: number;
  p: number;
  salt: string; // base64
  nonce: string; // base64
}

/** Cấu trúc file sao lưu. maHoa = null => duLieu là object; có => duLieu là bản mã base64 */
export interface IFileSaoLuu {
  dinhDang: string;
  phienBanDinhDang: number;
  thongTin: IThongTinSaoLuu;
  maHoa: IMaHoaSaoLuu | null;
  duLieu: INoiDungSaoLuu | string;
}

/** File đã đọc phần đầu (chưa giải mã) */
export interface IFileSaoLuuDaDoc {
  thongTin: IThongTinSaoLuu;
  coMatKhau: boolean;
  file: IFileSaoLuu;
}
