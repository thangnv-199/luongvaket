/** Giá trị 1 ô CSV. null/undefined => ô trống */
export type TOCsv = string | number | null | undefined;

/** BOM UTF-8: Excel cần để đọc đúng tiếng Việt có dấu */
const BOM = '﻿';

/** Bọc ngoặc kép khi ô có dấu phẩy, ngoặc kép, xuống dòng hoặc khoảng trắng đầu/cuối (RFC 4180) */
const oCsv = (giaTri: TOCsv) => {
  if (giaTri === null || giaTri === undefined) return '';
  const chuoi = String(giaTri);
  return /[",\r\n]|^\s|\s$/.test(chuoi) ? `"${chuoi.replace(/"/g, '""')}"` : chuoi;
};

/** Tạo nội dung file CSV (dấu phẩy, xuống dòng CRLF, có BOM) từ dòng tiêu đề + các dòng dữ liệu */
export const taoCsv = (tieuDe: string[], dsDong: TOCsv[][]) =>
  BOM + [tieuDe, ...dsDong].map((dong) => dong.map(oCsv).join(',')).join('\r\n') + '\r\n';

/** Số ghi vào CSV: tối đa soLe chữ số lẻ, dấu chấm thập phân, không phân cách hàng nghìn, bỏ số 0 thừa */
export const soCsv = (so: number, soLe: number) => {
  const chuoi = so.toFixed(soLe);
  return soLe ? chuoi.replace(/\.?0+$/, '') : chuoi;
};
