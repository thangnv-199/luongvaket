import moment from 'moment';
import { DATE_FORMAT } from 'src/constants';

const ISO_DATE = 'YYYY-MM-DD';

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
  iso ? moment(iso, ISO_DATE).format(DATE_FORMAT) : '';

/** DD/MM/YYYY (hiển thị) => ISO (lưu DB). Rỗng => null */
export const ngayHienThiSangIso = (ngay: string) =>
  ngay ? moment(ngay, DATE_FORMAT, true).format(ISO_DATE) : null;
