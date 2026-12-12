/** Body bảng giá PNJ (phần dùng tới) */
export interface IGiaVangPnjResponse {
  data: { masp: string; tensp: string; giamua: number; giaban?: number | string | null }[];
  updateDate?: string; // DD/MM/YYYY HH:mm:ss (giờ Việt Nam)
}
