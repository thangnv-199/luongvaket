import moment from 'moment';
import { soCsv, taoCsv } from 'src/utils/csv';
// Import thẳng từng file (không qua services/index) vì Investment.api.ts dùng lại file này
import { DS_LOAI_DAU_TU, laySanPham } from '../services/Investment.config';
import {
  ELOAI_GIAO_DICH,
  ETIEN_TE,
  ICauHinhDauTu,
  LOAI_GIAO_DICH_LABEL,
  TLoaiDauTu,
} from '../services/Investment.enum';
import type { IGiaoDichDauTu } from '../services/Investment.type';

/** Cột file CSV giao dịch (giữ cố định: nhập lại file của app đọc theo tên cột) */
export const COT_CSV_GIAO_DICH = [
  'Ngày',
  'Danh mục',
  'Mã sản phẩm',
  'Sản phẩm',
  'Loại',
  'Số lượng',
  'Đơn vị',
  'Đơn giá',
  'Phí',
  'Thành tiền',
  'Tiền tệ',
  'Nơi giao dịch',
  'Ghi chú',
];

/** Số chữ số lẻ của tiền theo tiền tệ (USDT: giá coin nhỏ như PEPE cần nhiều số lẻ) */
const SO_LE_TIEN: Record<ETIEN_TE, number> = { [ETIEN_TE.VND]: 0, [ETIEN_TE.USDT]: 8 };

const TEN_TIEN_TE: Record<ETIEN_TE, string> = { [ETIEN_TE.VND]: 'VND', [ETIEN_TE.USDT]: 'USDT' };

/**
 * Nội dung file CSV giao dịch: theo thứ tự danh mục ở tab Đầu tư, trong mỗi danh mục cũ nhất trước.
 * Số lượng theo đơn vị gốc (vàng: chỉ, bạc: lượng, tiền số: coin), đơn giá + phí theo tiền tệ của
 * danh mục / 1 đơn vị gốc. Thành tiền: mua = tiền trả (kèm phí), bán = tiền nhận (trừ phí)
 */
export const taoCsvGiaoDich = (
  dsGiaoDich: IGiaoDichDauTu[],
  cauHinhTheoLoai: Record<TLoaiDauTu, ICauHinhDauTu>
) => {
  const thuTu = (loai: string) => DS_LOAI_DAU_TU.indexOf(loai as TLoaiDauTu);
  const dsDong = dsGiaoDich
    .filter((gd) => thuTu(gd.loaiTaiSan) >= 0)
    .sort(
      (a, b) =>
        thuTu(a.loaiTaiSan) - thuTu(b.loaiTaiSan) || a.ngay.localeCompare(b.ngay) || a.id - b.id
    )
    .map((gd) => {
      const cauHinh = cauHinhTheoLoai[gd.loaiTaiSan as TLoaiDauTu];
      const sanPham = laySanPham(cauHinh, gd.maSanPham);
      const soLe = SO_LE_TIEN[cauHinh.tienTe];
      const laMua = gd.loaiGiaoDich === ELOAI_GIAO_DICH.MUA;
      const thanhTien = gd.soLuong * gd.donGia + (laMua ? gd.phi : -gd.phi);
      return [
        gd.ngay,
        cauHinh.ten,
        gd.maSanPham,
        sanPham?.ten ?? gd.maSanPham,
        LOAI_GIAO_DICH_LABEL[gd.loaiGiaoDich],
        soCsv(gd.soLuong, cauHinh.soLeSoLuong),
        cauHinh.donViTheoSanPham ? sanPham?.tenNgan ?? gd.maSanPham : cauHinh.dsDonVi[0].nhan,
        soCsv(gd.donGia, soLe),
        soCsv(gd.phi, soLe),
        soCsv(thanhTien, soLe),
        TEN_TIEN_TE[cauHinh.tienTe],
        gd.noiGiaoDich,
        gd.ghiChu,
      ];
    });
  return taoCsv(COT_CSV_GIAO_DICH, dsDong);
};

/** Tên file CSV: luongket_giao_dich[_<loai>]_YYYY-MM-DD.csv */
export const tenFileCsvGiaoDich = (loaiTaiSan?: TLoaiDauTu, luc = moment()) =>
  `luongket_giao_dich${loaiTaiSan ? `_${loaiTaiSan}` : ''}_${luc.format('YYYY-MM-DD')}.csv`;
