import { ELY_DO_BO_QUA, ENGUON_NHAP } from './Import.enum';
import { ELOAI_GIAO_DICH } from './Investment.enum';
import type { ILuuGiaoDichPayload, ISanPhamThem } from './Investment.type';

/** 1 lệnh đã khớp đọc từ file của sàn (tiền số, định giá USDT) */
export interface ILenhSan {
  /** '<nguon>:<mã lệnh ở sàn>', chống nhập trùng */
  maNgoai: string;
  /** Cặp ở sàn: 'BTCUSDT' */
  cap: string;
  /** Ký hiệu coin, đã bỏ tiền tố số lượng: 1000CATUSDT => 'CAT' */
  kyHieu: string;
  loaiGiaoDich: ELOAI_GIAO_DICH;
  /** Số coin đã khớp (đã nhân hệ số tiền tố) */
  soLuong: number;
  /** Tổng USDT đã khớp */
  tongTien: number;
  /** Giờ Việt Nam 'YYYY-MM-DD HH:mm:ss' */
  luc: string;
  /** YYYY-MM-DD theo giờ Việt Nam */
  ngay: string;
}

/** 1 lệnh trong file không được nhập */
export interface ILenhBoQua {
  lyDo: ELY_DO_BO_QUA;
  cap: string;
}

/** Kết quả đọc 1 file của sàn */
export interface IKetQuaDocFileSan {
  nguon: ENGUON_NHAP;
  /** Tên loại file: 'Lịch sử lệnh Spot' */
  tenDinhDang: string;
  dsLenh: ILenhSan[];
  dsBoQua: ILenhBoQua[];
}

/** 1 giao dịch sẽ nhập: 1 lệnh hoặc gộp các lệnh cùng coin, cùng chiều, cùng ngày */
export interface IGiaoDichNhap {
  /** maNgoai của lệnh đầu tiên */
  key: string;
  dsMaNgoai: string[];
  kyHieu: string;
  loaiGiaoDich: ELOAI_GIAO_DICH;
  ngay: string;
  /** Lúc khớp của lệnh đầu tiên (thứ tự nhập trong ngày) */
  luc: string;
  soLuong: number;
  tongTien: number;
  /** tongTien / soLuong (USDT / coin) */
  donGia: number;
}

/** Payload ghi 1 lần nhập vào SQLite */
export interface INhapGiaoDichPayload {
  nguon: ENGUON_NHAP;
  tenFile: string;
  dsGiaoDich: (Omit<ILuuGiaoDichPayload, 'id'> & { dsMaNgoai: string[] })[];
  /** Coin khớp tự động chưa có trong danh mục => thêm vào san_pham_dau_tu */
  dsCoinMoi: ISanPhamThem[];
}

/** 1 lần nhập (bảng lan_nhap_giao_dich), kèm số giao dịch còn lại của lần đó */
export interface ILanNhap {
  id: number;
  nguon: ENGUON_NHAP;
  tenFile: string | null;
  soGiaoDich: number;
  conLai: number;
  taoLuc: string;
}
