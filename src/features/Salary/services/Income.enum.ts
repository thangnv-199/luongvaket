/** Loại thu nhập ngoài lương (lưu trong SQLite dạng chuỗi) */
export enum ELOAI_THU_NHAP_KHAC {
  THUONG = 'thuong',
  LUONG_THANG_13 = 'luong_thang_13',
  PHU_CAP = 'phu_cap',
  LAM_THEM = 'lam_them',
  CHO_THUE = 'cho_thue',
  DAU_TU = 'dau_tu',
  KHAC = 'khac',
}

export const LOAI_THU_NHAP_KHAC_LABEL: Record<ELOAI_THU_NHAP_KHAC, string> = {
  [ELOAI_THU_NHAP_KHAC.THUONG]: 'Thưởng',
  [ELOAI_THU_NHAP_KHAC.LUONG_THANG_13]: 'Lương tháng 13',
  [ELOAI_THU_NHAP_KHAC.PHU_CAP]: 'Phụ cấp',
  [ELOAI_THU_NHAP_KHAC.LAM_THEM]: 'Làm thêm / Freelance',
  [ELOAI_THU_NHAP_KHAC.CHO_THUE]: 'Cho thuê',
  [ELOAI_THU_NHAP_KHAC.DAU_TU]: 'Đầu tư / Lãi',
  [ELOAI_THU_NHAP_KHAC.KHAC]: 'Khác',
};

/** Loại chọn được cho khoản gắn với nơi làm việc (nhập ở form Nơi làm việc) */
export const LOAI_THU_NHAP_CONG_TY: ELOAI_THU_NHAP_KHAC[] = [
  ELOAI_THU_NHAP_KHAC.THUONG,
  ELOAI_THU_NHAP_KHAC.LUONG_THANG_13,
  ELOAI_THU_NHAP_KHAC.PHU_CAP,
  ELOAI_THU_NHAP_KHAC.KHAC,
];

/** Loại chọn được cho thu nhập ngoài công ty (nhập ở màn Thống kê thu nhập) */
export const LOAI_THU_NHAP_NGOAI_CONG_TY: ELOAI_THU_NHAP_KHAC[] = [
  ELOAI_THU_NHAP_KHAC.LAM_THEM,
  ELOAI_THU_NHAP_KHAC.CHO_THUE,
  ELOAI_THU_NHAP_KHAC.DAU_TU,
  ELOAI_THU_NHAP_KHAC.KHAC,
];
