export interface IThongKeDuLieu {
  soBanGhi: { bang: string; soDong: number }[];
  tongBanGhi: number;
  dungLuongDatabase: number; // byte
  dungLuongDuPhong: number; // byte, bản dự phòng trước lần khôi phục gần nhất
}
