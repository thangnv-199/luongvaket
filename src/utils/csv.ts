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

/**
 * Đọc nội dung CSV (dấu phẩy, RFC 4180: ngoặc kép, "" trong ngoặc, xuống dòng trong ô) => mảng dòng.
 * Bỏ BOM đầu file và dòng trống
 */
export const docCsv = (noiDung: string): string[][] => {
  const dsDong: string[][] = [];
  let dong: string[] = [];
  let o = '';
  let trongNgoac = false;
  const text = noiDung.replace(/^﻿/, '');

  const ketThucDong = () => {
    dong.push(o);
    if (dong.some((item) => item.trim())) dsDong.push(dong);
    dong = [];
    o = '';
  };

  for (let i = 0; i < text.length; i += 1) {
    const kyTu = text[i];
    if (trongNgoac) {
      if (kyTu !== '"') o += kyTu;
      else if (text[i + 1] === '"') {
        o += '"';
        i += 1;
      } else trongNgoac = false;
    } else if (kyTu === '"') trongNgoac = true;
    else if (kyTu === ',') {
      dong.push(o);
      o = '';
    } else if (kyTu === '\n') ketThucDong();
    else if (kyTu !== '\r') o += kyTu;
  }
  if (o || dong.length) ketThucDong();
  return dsDong;
};

/** Số ghi vào CSV: tối đa soLe chữ số lẻ, dấu chấm thập phân, không phân cách hàng nghìn, bỏ số 0 thừa */
export const soCsv = (so: number, soLe: number) => {
  const chuoi = so.toFixed(soLe);
  return soLe ? chuoi.replace(/\.?0+$/, '') : chuoi;
};
