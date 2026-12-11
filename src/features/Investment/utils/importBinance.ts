import moment from 'moment';
// Import thẳng từng file (không qua services/index) để dùng được trong test + services
import {
  DS_DONG_DINH_GIA,
  ELY_DO_BO_QUA,
  ENGUON_NHAP,
  MUI_GIO_VIET_NAM,
  TIEN_TO_SO_LUONG,
} from '../services/Import.enum';
import type { IKetQuaDocFileSan, ILenhBoQua, ILenhSan } from '../services/Import.type';
import { ELOAI_GIAO_DICH } from '../services/Investment.enum';
import { lamTronSoLuong } from './common';

/**
 * Tên cột (đã chuẩn hoá) của file "Lịch sử lệnh Spot" Binance, bản tiếng Việt + tiếng Anh. File có 2
 * cột thời gian (đặt lệnh, cập nhật cuối): lấy cột sau = lúc lệnh khớp xong
 */
const COT_LICH_SU_LENH = {
  maLenh: ['số đơn hàng', 'orderno', 'order no', 'order id'],
  cap: ['cặp giao dịch', 'pair'],
  ben: ['bên', 'side'],
  daKhop: ['đã thực hiện', 'executed', 'filled'],
  tong: ['tổng khối lượng giao dịch', 'trading total', 'total'],
  trangThai: ['trạng thái', 'status'],
  thoiGian: ['thời gian', 'time', 'date(utc)', 'date'],
};

type TCot = Record<keyof typeof COT_LICH_SU_LENH, number>;

/** Trạng thái lệnh còn mở (có thể khớp thêm) */
const TRANG_THAI_DANG_MO = ['new', 'partially_filled', 'pending_new', 'mới', 'khớp một phần'];

const DINH_DANG_THOI_GIAN = [
  'YYYY-MM-DD HH:mm:ss',
  'YYYY-MM-DD HH:mm',
  'YY-MM-DD HH:mm:ss',
  'DD/MM/YYYY HH:mm:ss',
  'DD/MM/YYYY HH:mm',
];

/** Bỏ chú thích ¹²³, khoảng trắng thừa, chữ thường */
const chuanHoaTieuDe = (tieuDe: string) =>
  tieuDe
    .normalize('NFC')
    .replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰]/g, '')
    .trim()
    .toLowerCase();

/** Vị trí các cột cần dùng; thiếu cột nào => null (không phải file này) */
const timCot = (tieuDe: string[]): TCot | null => {
  const ds = tieuDe.map(chuanHoaTieuDe);
  const ketQua = {} as TCot;
  for (const [ten, dsTen] of Object.entries(COT_LICH_SU_LENH)) {
    const viTri = ds.flatMap((item, index) => (dsTen.includes(item) ? [index] : []));
    if (!viTri.length) return null;
    ketQua[ten as keyof TCot] = viTri[viTri.length - 1];
  }
  return ketQua;
};

/**
 * Múi giờ (giờ) của thời gian trong file: tên file Binance tiếng Việt có "(UTC+7)", bản tiếng Anh
 * ghi "Date(UTC)" ở tiêu đề. Không có thông tin => coi là giờ Việt Nam
 */
export const muiGioFile = (tenFile: string, tieuDe: string[]) => {
  const regex = /UTC\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?/i;
  const khop = tenFile.match(regex) ?? tieuDe.join(' ').match(regex);
  if (khop) return (khop[1] === '-' ? -1 : 1) * (Number(khop[2]) + Number(khop[3] ?? 0) / 60);
  return tieuDe.some((item) => /utc/i.test(item)) ? 0 : MUI_GIO_VIET_NAM;
};

/** "0.00485BTC" => 0.00485 (bỏ hậu tố ký hiệu); sai => null */
const docSo = (giaTri: string | undefined, hauTo?: string) => {
  let chuoi = (giaTri ?? '').trim().toUpperCase();
  chuoi =
    hauTo && chuoi.endsWith(hauTo) ? chuoi.slice(0, -hauTo.length) : chuoi.replace(/[A-Z]+$/, '');
  chuoi = chuoi.replace(/,/g, '');
  if (!/^-?\d+(\.\d+)?(E-?\d+)?$/.test(chuoi)) return null;
  return Number(chuoi);
};

/** 'BTCUSDT' => { coSo: 'BTC', dinhGia: 'USDT' }; đồng định giá không phải USDT/tương đương => null */
const tachCap = (cap: string) => {
  const dinhGia = DS_DONG_DINH_GIA.find((item) => cap.endsWith(item) && cap.length > item.length);
  return dinhGia ? { coSo: cap.slice(0, -dinhGia.length), dinhGia } : null;
};

/** '1000CAT' => { kyHieu: 'CAT', heSo: 1000 }; không có tiền tố => heSo 1 */
export const boTienToSoLuong = (coSo: string) => {
  const tienTo = TIEN_TO_SO_LUONG.find(
    (item) => coSo.startsWith(item.tienTo) && /^[A-Z]/.test(coSo.slice(item.tienTo.length))
  );
  return tienTo
    ? { kyHieu: coSo.slice(tienTo.tienTo.length), heSo: tienTo.heSo }
    : { kyHieu: coSo, heSo: 1 };
};

const docBen = (ben: string | undefined) => {
  const giaTri = chuanHoaTieuDe(ben ?? '');
  if (['buy', 'mua'].includes(giaTri)) return ELOAI_GIAO_DICH.MUA;
  if (['sell', 'bán', 'ban'].includes(giaTri)) return ELOAI_GIAO_DICH.BAN;
  return null;
};

/** File "Lịch sử lệnh Spot" (Order History) Binance: nhận dạng theo dòng tiêu đề */
export const laLichSuLenhBinance = (tieuDe: string[]) => !!timCot(tieuDe);

/**
 * Đọc file "Lịch sử lệnh Spot" Binance (CSV, tiếng Việt / tiếng Anh). Nhập phần đã khớp của lệnh đã
 * kết thúc, cặp định giá USDT (USDC, FDUSD coi như USDT). File không có phí giao dịch
 */
export const docLichSuLenhBinance = (
  tieuDe: string[],
  dsDong: string[][],
  tenFile: string
): IKetQuaDocFileSan => {
  const cot = timCot(tieuDe)!;
  const lechGio = MUI_GIO_VIET_NAM - muiGioFile(tenFile, tieuDe);
  const dsLenh: ILenhSan[] = [];
  const dsBoQua: ILenhBoQua[] = [];

  for (const dong of dsDong) {
    const cap = (dong[cot.cap] ?? '').toUpperCase().replace(/[/\-_\s]/g, '');
    const boQua = (lyDo: ELY_DO_BO_QUA) => {
      dsBoQua.push({ lyDo, cap });
    };
    const tach = tachCap(cap);
    const daKhop = docSo(dong[cot.daKhop], tach?.coSo);

    if (!cap || daKhop === null) {
      boQua(ELY_DO_BO_QUA.LOI_DONG);
      continue;
    }
    if (daKhop <= 0) {
      boQua(ELY_DO_BO_QUA.CHUA_KHOP);
      continue;
    }
    if (TRANG_THAI_DANG_MO.includes(chuanHoaTieuDe(dong[cot.trangThai] ?? ''))) {
      boQua(ELY_DO_BO_QUA.DANG_MO);
      continue;
    }
    if (!tach) {
      boQua(ELY_DO_BO_QUA.KHONG_PHAI_USDT);
      continue;
    }

    const loaiGiaoDich = docBen(dong[cot.ben]);
    const tongTien = docSo(dong[cot.tong], tach.dinhGia);
    const maLenh = (dong[cot.maLenh] ?? '').trim();
    const thoiGian = moment.utc((dong[cot.thoiGian] ?? '').trim(), DINH_DANG_THOI_GIAN, true);
    if (!loaiGiaoDich || !tongTien || tongTien <= 0 || !maLenh || !thoiGian.isValid()) {
      boQua(ELY_DO_BO_QUA.LOI_DONG);
      continue;
    }

    const { kyHieu, heSo } = boTienToSoLuong(tach.coSo);
    const luc = thoiGian.add(lechGio * 60, 'minutes').format('YYYY-MM-DD HH:mm:ss');
    dsLenh.push({
      maNgoai: `${ENGUON_NHAP.BINANCE}:${maLenh}`,
      cap,
      kyHieu,
      loaiGiaoDich,
      soLuong: lamTronSoLuong(daKhop * heSo, 8),
      tongTien,
      luc,
      ngay: luc.slice(0, 10),
    });
  }

  return { nguon: ENGUON_NHAP.BINANCE, tenDinhDang: 'Lịch sử lệnh Spot', dsLenh, dsBoQua };
};
