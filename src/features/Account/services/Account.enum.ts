/** Giới tính (lưu trong SQLite dạng chuỗi) */
export enum EGIOI_TINH {
  NAM = 'nam',
  NU = 'nu',
}

export const GIOI_TINH_LABEL: Record<EGIOI_TINH, string> = {
  [EGIOI_TINH.NAM]: 'Nam',
  [EGIOI_TINH.NU]: 'Nữ',
};
