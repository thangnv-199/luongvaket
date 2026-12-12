/** Quan hệ với người phụ thuộc (lưu trong SQLite dạng chuỗi) */
export enum EQUAN_HE_PHU_THUOC {
  CON = 'con',
  VO_CHONG = 'vo_chong',
  CHA_ME = 'cha_me',
  KHAC = 'khac',
}

export const QUAN_HE_PHU_THUOC_LABEL: Record<EQUAN_HE_PHU_THUOC, string> = {
  [EQUAN_HE_PHU_THUOC.CON]: 'Con',
  [EQUAN_HE_PHU_THUOC.VO_CHONG]: 'Vợ/chồng',
  [EQUAN_HE_PHU_THUOC.CHA_ME]: 'Cha/mẹ',
  [EQUAN_HE_PHU_THUOC.KHAC]: 'Khác',
};

/** Con dưới tuổi này được giảm trừ (lớn hơn chỉ khi còn đi học / khuyết tật) */
export const TUOI_CON_PHU_THUOC = 18;
