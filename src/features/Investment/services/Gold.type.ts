import { ELOAI_GIAO_DICH, ELOAI_TAI_SAN, ENGUON_GIA } from './Gold.enum';

/** 1 giao dịch mua/bán tài sản (bảng giao_dich_dau_tu). Vàng: soLuong theo chỉ, donGia đ/chỉ */
export interface IGiaoDichDauTu {
  id: number;
  loaiTaiSan: ELOAI_TAI_SAN;
  maSanPham: string;
  loaiGiaoDich: ELOAI_GIAO_DICH;
  soLuong: number;
  donGia: number;
  phi: number;
  ngay: string; // YYYY-MM-DD
  noiGiaoDich: string | null;
  ghiChu: string | null;
  taoLuc: string;
  capNhatLuc: string;
}

/** Payload thêm/sửa giao dịch: có id => sửa */
export type ILuuGiaoDichPayload = Omit<IGiaoDichDauTu, 'id' | 'taoLuc' | 'capNhatLuc'> & {
  id?: number;
};

/** 1 mức giá (bảng gia_tai_san), theo đơn vị gốc */
export interface IGiaTaiSan {
  id: number;
  loaiTaiSan: ELOAI_TAI_SAN;
  maSanPham: string;
  giaMuaVao: number;
  giaBanRa: number | null;
  nguon: ENGUON_GIA;
  niemYetLuc: string | null; // ISO
  tuLuc: string; // ISO
  denLuc: string; // ISO
}

/** Giá vừa lấy từ nguồn, chưa lưu */
export type IGiaMoi = Pick<IGiaTaiSan, 'maSanPham' | 'giaMuaVao' | 'giaBanRa' | 'niemYetLuc'>;

/** Payload nhập giá tay */
export type INhapGiaTayPayload = Pick<
  IGiaTaiSan,
  'loaiTaiSan' | 'maSanPham' | 'giaMuaVao' | 'giaBanRa'
>;

/** Body bảng giá PNJ (phần dùng tới) */
export interface IGiaVangPnjResponse {
  data: { masp: string; tensp: string; giamua: number; giaban?: number | null }[];
  updateDate?: string; // DD/MM/YYYY HH:mm:ss (giờ Việt Nam)
}

/** Body giá vàng thế giới gold-api.com (phần dùng tới) */
export interface IGiaVangTheGioiResponse {
  price: number; // USD/ounce
  updatedAt?: string; // ISO
}
