/** Loại mốc sự nghiệp tự thêm (lưu trong SQLite dạng chuỗi) */
export enum ELOAI_MOC_TU_THEM {
  CHUNG_CHI = 'chung_chi',
  KHEN_THUONG = 'khen_thuong',
  DU_AN = 'du_an',
  HOC_TAP = 'hoc_tap',
  KHAC = 'khac',
}

export const LOAI_MOC_TU_THEM_LABEL: Record<ELOAI_MOC_TU_THEM, string> = {
  [ELOAI_MOC_TU_THEM.CHUNG_CHI]: 'Chứng chỉ',
  [ELOAI_MOC_TU_THEM.KHEN_THUONG]: 'Khen thưởng',
  [ELOAI_MOC_TU_THEM.DU_AN]: 'Dự án',
  [ELOAI_MOC_TU_THEM.HOC_TAP]: 'Học tập',
  [ELOAI_MOC_TU_THEM.KHAC]: 'Khác',
};

/** Loại mốc trên Timeline sự nghiệp (tự tạo từ dữ liệu + mốc tự thêm) */
export enum ELOAI_MOC_SU_NGHIEP {
  BAT_DAU = 'bat_dau', // công việc đầu tiên
  VAO_CONG_TY = 'vao_cong_ty',
  DOI_VI_TRI = 'doi_vi_tri', // đổi chức danh / hình thức trong cùng công ty
  NGHI_VIEC = 'nghi_viec',
  KHOANG_NGHI = 'khoang_nghi', // khoảng trống giữa 2 công việc
  THAY_DOI_LUONG = 'thay_doi_luong', // mức lương mới trong cùng vị trí
  THUONG = 'thuong', // thưởng / tháng 13 từ 1 tháng lương trở lên
  THAM_NIEN = 'tham_nien', // tròn N năm đi làm
  TU_THEM = 'tu_them',
}

/** Nhóm để lọc trên Timeline */
export enum ENHOM_MOC_SU_NGHIEP {
  CONG_VIEC = 'cong_viec',
  LUONG = 'luong',
  THAM_NIEN = 'tham_nien',
  TU_THEM = 'tu_them',
}

export const NHOM_MOC_SU_NGHIEP_LABEL: Record<ENHOM_MOC_SU_NGHIEP, string> = {
  [ENHOM_MOC_SU_NGHIEP.CONG_VIEC]: 'Công việc',
  [ENHOM_MOC_SU_NGHIEP.LUONG]: 'Lương',
  [ENHOM_MOC_SU_NGHIEP.THAM_NIEN]: 'Thâm niên',
  [ENHOM_MOC_SU_NGHIEP.TU_THEM]: 'Của tôi',
};

/** Mốc thâm niên (năm đi làm, cộng dồn không tính trùng) */
export const MOC_THAM_NIEN_NAM = [1, 3, 5, 10, 15, 20, 25, 30, 35, 40];

/** Thưởng từ bao nhiêu tháng lương trở lên thì hiện thành mốc */
export const SO_THANG_LUONG_THUONG_LON = 1;
