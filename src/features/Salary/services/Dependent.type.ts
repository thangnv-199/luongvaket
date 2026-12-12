import { EQUAN_HE_PHU_THUOC } from './Dependent.enum';

/** 1 người phụ thuộc giảm trừ gia cảnh (bảng nguoi_phu_thuoc) */
export interface INguoiPhuThuoc {
  id: number;
  hoTen: string;
  quanHe: EQUAN_HE_PHU_THUOC;
  ngaySinh: string | null; // YYYY-MM-DD
  maSoThue: string | null;
  tuThang: string; // YYYY-MM, tháng bắt đầu được giảm trừ
  denThang: string | null; // YYYY-MM, NULL = đang giảm trừ
  ghiChu: string | null;
  taoLuc: string;
  capNhatLuc: string;
}

/** Payload thêm/sửa người phụ thuộc: có id => sửa */
export type ILuuNguoiPhuThuocPayload = Omit<INguoiPhuThuoc, 'id' | 'taoLuc' | 'capNhatLuc'> & {
  id?: number;
};

/** Khoảng giảm trừ của 1 người phụ thuộc (đủ để đếm số người theo tháng) */
export type IKhoangPhuThuoc = Pick<INguoiPhuThuoc, 'tuThang' | 'denThang'>;
