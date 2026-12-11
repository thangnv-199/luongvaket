import { CAU_HINH_TIEN_SO } from './Crypto.enum';
import { CAU_HINH_VANG } from './Gold.enum';
import { ELOAI_TAI_SAN, ICauHinhDauTu, ISanPhamDauTu, TLoaiDauTu } from './Investment.enum';
import type { ISanPhamThem } from './Investment.type';
import { CAU_HINH_BAC } from './Silver.enum';

/** Cấu hình từng loại tài sản có danh mục */
export const CAU_HINH_DAU_TU: Record<TLoaiDauTu, ICauHinhDauTu> = {
  [ELOAI_TAI_SAN.VANG]: CAU_HINH_VANG,
  [ELOAI_TAI_SAN.BAC]: CAU_HINH_BAC,
  [ELOAI_TAI_SAN.TIEN_SO]: CAU_HINH_TIEN_SO,
};

/** Thứ tự danh mục ở tab Đầu tư */
export const DS_LOAI_DAU_TU: TLoaiDauTu[] = [
  ELOAI_TAI_SAN.VANG,
  ELOAI_TAI_SAN.BAC,
  ELOAI_TAI_SAN.TIEN_SO,
];

/** Sản phẩm theo mã của 1 loại tài sản (không có => undefined) */
export const laySanPham = (cauHinh: ICauHinhDauTu, maSanPham: string): ISanPhamDauTu | undefined =>
  cauHinh.dsSanPham.find((item) => item.ma === maSanPham);

/** Tên ngắn của sản phẩm, không có trong cấu hình thì hiện mã */
export const tenSanPham = (cauHinh: ICauHinhDauTu, maSanPham: string) =>
  laySanPham(cauHinh, maSanPham)?.tenNgan ?? maSanPham;

/** Cấu hình có dsSanPham gộp sản phẩm tự thêm (san_pham_dau_tu), như hook useCauHinh */
export const gopSanPhamThem = (
  cauHinh: ICauHinhDauTu,
  dsSanPhamThem: ISanPhamThem[]
): ICauHinhDauTu => {
  const daCo = new Set(cauHinh.dsSanPham.map((item) => item.ma));
  const them = dsSanPhamThem
    .filter((item) => item.loaiTaiSan === cauHinh.loaiTaiSan && !daCo.has(item.ma))
    .map(({ ma, ten, tenNgan, maNguon }) => ({ ma, ten, tenNgan, maNguon }));
  return them.length ? { ...cauHinh, dsSanPham: [...cauHinh.dsSanPham, ...them] } : cauHinh;
};
