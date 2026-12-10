import moment from 'moment';
import { DATE_FORMAT, DATE_ISO_FORMAT } from 'src/constants';

/** Chữ cái đầu của tên (từ cuối họ tên): "Nguyễn Văn An" => "A" */
export const getChuCaiDau = (hoTen?: string | null) => {
  const ten = hoTen?.trim().split(/\s+/).pop();
  return ten ? ten.charAt(0).toLocaleUpperCase('vi') : '?';
};

/** Gõ ngày: chỉ giữ số, tự chèn "/" => DD/MM/YYYY */
export const formatNgayKhiGo = (text: string) => {
  const so = text.replace(/\D/g, '').slice(0, 8);
  if (so.length <= 2) return so;
  if (so.length <= 4) return `${so.slice(0, 2)}/${so.slice(2)}`;
  return `${so.slice(0, 2)}/${so.slice(2, 4)}/${so.slice(4)}`;
};

/** DD/MM/YYYY hợp lệ (strict) */
export const isNgayHopLe = (ngay: string) => moment(ngay, DATE_FORMAT, true).isValid();

/** ISO (lưu DB) => DD/MM/YYYY (hiển thị) */
export const isoSangNgayHienThi = (iso?: string | null) =>
  iso ? moment(iso, DATE_ISO_FORMAT).format(DATE_FORMAT) : '';

/** DD/MM/YYYY (hiển thị) => ISO (lưu DB). Rỗng => null */
export const ngayHienThiSangIso = (ngay: string) =>
  ngay ? moment(ngay, DATE_FORMAT, true).format(DATE_ISO_FORMAT) : null;

/** Dung lượng (byte) => chuỗi dễ đọc: 0 B, 512 B, 12,3 KB, 1,5 MB (dấu phẩy thập phân) */
export const formatDungLuong = (byte: number) => {
  const donVi = ['B', 'KB', 'MB', 'GB'];
  let giaTri = Math.max(0, byte);
  let i = 0;
  while (giaTri >= 1024 && i < donVi.length - 1) {
    giaTri /= 1024;
    i += 1;
  }
  const lamTron = i === 0 ? Math.round(giaTri) : Math.round(giaTri * 10) / 10;
  return `${String(lamTron).replace('.', ',')} ${donVi[i]}`;
};
