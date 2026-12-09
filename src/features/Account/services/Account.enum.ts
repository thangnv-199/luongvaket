/** Giới tính (lưu trong SQLite dạng chuỗi) */
export enum EGIOI_TINH {
  NAM = 'nam',
  NU = 'nu',
  KHAC = 'khac',
}

export const GIOI_TINH_LABEL: Record<EGIOI_TINH, string> = {
  [EGIOI_TINH.NAM]: 'Nam',
  [EGIOI_TINH.NU]: 'Nữ',
  [EGIOI_TINH.KHAC]: 'Khác',
};
