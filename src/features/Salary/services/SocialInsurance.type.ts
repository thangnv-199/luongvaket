/** Thông tin sổ BHXH / thẻ BHYT (bảng bao_hiem_xa_hoi, 1 dòng). Trường không nhập = null */
export interface IThongTinBhxh {
  maSoBhxh: string | null; // 10 chữ số
  noiKcbBanDau: string | null;
  hanTheBhyt: string | null; // YYYY-MM-DD
  ghiChu: string | null;
  capNhatLuc: string;
}

/** Payload lưu thông tin sổ/thẻ */
export type ILuuThongTinBhxhPayload = Omit<IThongTinBhxh, 'capNhatLuc'>;

/** 1 giai đoạn đóng BHXH ở 1 đơn vị (bảng qua_trinh_dong_bhxh) */
export interface IQuaTrinhDongBhxh {
  id: number;
  noiLamViecId: number | null; // liên kết tuỳ chọn tới noi_lam_viec
  donVi: string;
  batDau: string; // YYYY-MM
  ketThuc: string | null; // YYYY-MM, null = đang đóng
  ghiChu: string | null;
  taoLuc: string;
  capNhatLuc: string;
}

/**
 * Payload thêm/sửa giai đoạn đóng: có id => sửa. Thêm mới có thể kèm mức đóng đầu tiên (áp dụng
 * từ tháng bắt đầu), các mức sau thêm ở màn sửa
 */
export type ILuuQuaTrinhDongBhxhPayload = Omit<
  IQuaTrinhDongBhxh,
  'id' | 'taoLuc' | 'capNhatLuc'
> & { id?: number; mucDongBanDau?: number | null };

/** 1 mức lương đóng BHXH của 1 giai đoạn (bảng muc_dong_bhxh), áp dụng từ tuThang tới lần đổi sau */
export interface IMucDongBhxh {
  id: number;
  quaTrinhDongId: number;
  tuThang: string; // YYYY-MM
  soTien: number; // VNĐ/tháng
  ghiChu: string | null;
  taoLuc: string;
}

/** Payload thêm/sửa mức đóng: có id => sửa */
export type ILuuMucDongBhxhPayload = Omit<IMucDongBhxh, 'id' | 'taoLuc'> & { id?: number };

/** Khoảng tháng không đóng BHXH giữa 2 giai đoạn (YYYY-MM, tính cả 2 đầu) */
export interface IKhoangTrongBhxh {
  batDau: string;
  ketThuc: string;
  soThang: number;
}

/** Tóm tắt quá trình đóng BHXH */
export interface ITomTatBhxh {
  tongSoThang: number; // không tính trùng các giai đoạn đóng song song
  phanTramMocHuu: number; // 0–100, so với số tháng đóng tối thiểu để hưởng lương hưu
  soThangConThieu: number;
  dangDong: boolean;
  khoangTrong: IKhoangTrongBhxh[]; // mới nhất trước
  idTrung: Set<number>; // các giai đoạn chồng thời gian với giai đoạn khác
}

/** Nơi làm việc chưa có trong quá trình đóng, gợi ý thêm (gộp theo công ty) */
export interface IGoiYQuaTrinhDong {
  noiLamViecId: number; // vị trí mới nhất của công ty
  donVi: string;
  batDau: string;
  ketThuc: string | null;
}

/** Tiền đóng (VNĐ) của 1 bên, chia theo khoản */
export interface ITienDongBen {
  bhxh: number;
  bhyt: number;
  bhtn: number;
  tong: number;
}

/** Ước tính tổng tiền đã đóng BHXH/BHYT/BHTN */
export interface ITienDaDong {
  nguoiLaoDong: ITienDongBen;
  congTy: ITienDongBen;
  tong: number; // người lao động + công ty
  soThangDaTinh: number; // số tháng có mức đóng (cộng cả giai đoạn trùng)
  soThangThieuMucDong: number; // tháng thuộc giai đoạn đóng nhưng chưa có mức đóng => không tính
  theoQuaTrinh: Map<number, { nguoiLaoDong: number; congTy: number }>;
}

/** Ước tính tiền BHXH một lần (nếu rút ở thời điểm hiện tại) */
export interface IBhxhMotLan {
  soTien: number;
  mucBinhQuan: number; // bình quân tiền lương tháng đóng đã điều chỉnh trượt giá
  tongLuongDieuChinh: number;
  soThangCoLuong: number; // số tháng dùng để tính bình quân
  soThangThieuLuong: number; // tháng đã đóng nhưng chưa nhập mức đóng => không vào bình quân
  soThangTruoc2014: number; // thời gian đóng (mỗi tháng tính 1 lần dù đóng 2 nơi)
  soThangTu2014: number;
  soNamTinhTruoc2014: number; // sau khi chuyển tháng lẻ sang giai đoạn từ 2014
  soNamTinhTu2014: number; // đã làm tròn tháng lẻ (1–6 => 0,5 năm; 7–11 => 1 năm)
  duoi1Nam: boolean; // tính theo 22% × tổng tiền lương
  biGioiHan: boolean; // dưới 1 năm và bị giới hạn ở 2 tháng bình quân
  // Điều kiện rút vì nghỉ việc 12 tháng
  coThoiGianTruocMoc: boolean;
  duoiSoNamToiDa: boolean;
  dangDong: boolean;
  soThangDaNghi: number | null; // số tháng trọn không đóng tính tới tháng trước; đang đóng => null
}

/** Ước tính trợ cấp thất nghiệp (nếu nghỉ việc ở thời điểm hiện tại / đã nghỉ) */
export interface ITroCapThatNghiep {
  soThangDongBhtn: number; // tổng tháng đóng BHTN (từ 01/2009, mỗi tháng tính 1 lần)
  soThangHuong: number; // 0 = chưa đủ 12 tháng
  mucBinhQuan: number; // bình quân tiền lương các tháng gần nhất có mức đóng
  soThangTinhBinhQuan: number; // <= 6
  thangCuoiDong: string; // YYYY-MM, tháng cuối dùng để tra lương tối thiểu vùng
  mucTran: number;
  biGioiHanTran: boolean;
  mucHangThang: number;
  tongTien: number;
  soThangTrongKyXet: number; // số tháng đóng BHTN trong 24 tháng trước khi nghỉ
  dangDong: boolean;
  soThangDaNghi: number | null;
}

/** Thời điểm nghỉ hưu theo tuổi */
export interface IThoiDiemNghiHuu {
  thangDuTuoi: string; // YYYY-MM, tháng đủ tuổi nghỉ hưu (nghỉ cuối tháng này)
  thangHuong: string; // YYYY-MM, tháng bắt đầu hưởng lương hưu (tháng sau)
  tuoiThang: number; // tuổi nghỉ hưu tính bằng tháng (vd. 62 tuổi = 744)
  soThangConLai: number; // từ tháng hiện tại tới tháng đủ tuổi, đã đủ tuổi => 0
  daDuTuoi: boolean;
}

/** 1 kịch bản ước tính lương hưu */
export interface IKichBanLuongHuu {
  soThangDong: number; // tổng tháng đóng khi nghỉ hưu
  soNamTinh: number; // đã làm tròn tháng lẻ (1–6 => 0,5 năm; 7–11 => 1 năm)
  duDieuKien: boolean; // đủ 15 năm
  soThangConThieu: number; // tới mốc 15 năm
  tyLe: number | null; // % hưởng, chưa đủ điều kiện => null
  mucBinhQuan: number; // bình quân tiền lương tháng đóng (đã điều chỉnh trượt giá)
  luongHuu: number | null; // VNĐ/tháng, chưa đủ điều kiện => null
  theoMucThamChieu: boolean; // tính ra thấp hơn mức tham chiếu => nâng lên bằng mức tham chiếu
  soNamVuot: number; // số năm đóng vượt mức đạt 75%
  troCapMotLan: number; // trợ cấp 1 lần khi nghỉ hưu cho số năm vượt
}

/** Ước tính lương hưu: 2 kịch bản đóng tiếp tới khi nghỉ hưu / dừng đóng từ bây giờ */
export interface IUocTinhLuongHuu {
  nghiHuu: IThoiDiemNghiHuu;
  dungDong: IKichBanLuongHuu;
  dongTiep: IKichBanLuongHuu | null; // đã đủ tuổi / chưa có mức đóng nào => null
  mucDongGanNhat: number | null; // mức lương đóng gần nhất, dùng cho kịch bản đóng tiếp
  thangDatToiDa: string | null; // YYYY-MM đạt tỷ lệ 75% nếu đóng tiếp; đã đạt / không kịp => null
  daDatToiDa: boolean; // hiện tại đã đủ số năm đạt 75%
  soThangThieuLuong: number; // tháng đã đóng nhưng chưa nhập mức đóng => không vào bình quân
}
