import { EGIOI_TINH } from './Account.enum';

/** Thông tin cá nhân (bảng thong_tin_ca_nhan, chỉ 1 dòng). Trường không nhập = null */
export interface IThongTinCaNhan {
  hoTen: string;
  bietDanh: string | null;
  ngaySinh: string | null; // ISO YYYY-MM-DD
  gioiTinh: EGIOI_TINH | null;
  soDienThoai: string | null;
  email: string | null;
  diaChi: string | null;
  ngheNghiep: string | null;
  noiLamViec: string | null;
  capNhatLuc: string;
}

/** Payload lưu thông tin cá nhân */
export type ILuuThongTinCaNhanPayload = Omit<IThongTinCaNhan, 'capNhatLuc'>;
