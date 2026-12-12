import { EVUNG_LUONG } from './SocialInsurance.enum';

/** Tham số máy tính lương */
export interface IThamSoTinhLuong {
  soNguoiPhuThuoc: number;
  vung: EVUNG_LUONG;
  luongDongBh: number | null; // null = đóng bảo hiểm trên lương gross
  /** true + có luongDongBh => thu nhập chịu thuế = lương đóng bảo hiểm thay vì gross */
  thueTheoLuongDongBh?: boolean;
  thang?: string; // YYYY-MM, tháng áp dụng luật (mặc định tháng hiện tại)
}

/** Thuế của 1 bậc */
export interface IThueTheoBac {
  tu: number;
  den: number | null;
  thueSuat: number;
  thuNhapTrongBac: number;
  thue: number;
}

/** Tiền bảo hiểm của 1 bên */
export interface IBaoHiemBen {
  bhxh: number;
  bhyt: number;
  bhtn: number;
  tong: number;
}

/** Kết quả quy đổi lương gross <=> net */
export interface IKetQuaTinhLuong {
  gross: number;
  net: number;
  luongDongBh: number; // mức lương đóng bảo hiểm (trước trần)
  biGioiHanTranBhxh: boolean; // lương đóng vượt trần BHXH/BHYT
  biGioiHanTranBhtn: boolean; // lương đóng vượt trần BHTN
  nguoiLaoDong: IBaoHiemBen;
  congTy: IBaoHiemBen;
  thuNhapChiuThue: number; // gross, hoặc lương đóng bảo hiểm nếu thueTheoLuongDongBh
  thuNhapTruocThue: number; // thu nhập chịu thuế - bảo hiểm người lao động
  giamTruBanThan: number;
  giamTruPhuThuoc: number;
  thuNhapTinhThue: number;
  thue: number;
  thueTheoBac: IThueTheoBac[]; // chỉ các bậc có thu nhập
  tongChiPhiCongTy: number; // gross + bảo hiểm phần công ty
}
