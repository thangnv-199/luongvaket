// Hàm thuần của Trang chủ (không kéo theo SQLite) để test được: __tests__/homeUtils.test.ts
import { ETIEN_TE } from 'src/features/Investment/services/Investment.enum';
import type { TLoaiDauTu } from 'src/features/Investment/services/Investment.enum';

const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/** Lời chào theo giờ: 5h-11h sáng, 11h-13h trưa, 13h-18h chiều, còn lại tối */
export const loiChao = (gio: number) => {
  if (gio >= 5 && gio < 11) return 'Chào buổi sáng';
  if (gio >= 11 && gio < 13) return 'Chào buổi trưa';
  if (gio >= 13 && gio < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
};

/** Tên gọi = chữ cuối của họ tên: "Nguyễn Văn Thắng" => "Thắng". Trống => null */
export const tenGoi = (hoTen?: string | null) => {
  const tu = hoTen?.trim().split(/\s+/).filter(Boolean) ?? [];
  return tu.length ? tu[tu.length - 1] : null;
};

/** "Thứ Bảy, 12/12/2026" */
export const formatNgayDuong = (ngay: Date) =>
  `${THU[ngay.getDay()]}, ${String(ngay.getDate()).padStart(2, '0')}/${String(
    ngay.getMonth() + 1
  ).padStart(2, '0')}/${ngay.getFullYear()}`;

/** "16:05" */
export const formatGioPhut = (luc: Date) =>
  `${String(luc.getHours()).padStart(2, '0')}:${String(luc.getMinutes()).padStart(2, '0')}`;

/** 1 sản phẩm đang giữ để tính biến động 24h */
export interface ISanPhamBienDong {
  soLuong: number;
  /** Giá mua vào hiện tại, chưa có => null */
  giaHienTai: number | null;
  /** % 24h của nguồn (tiền số), không có => null */
  phanTram24h: number | null;
  /** Giá mua vào đã lưu cách đây 24h, không có => null */
  giaTruoc: number | null;
}

/**
 * Biến động giá trị 24h của các sản phẩm đang giữ (theo số lượng hiện tại, tiền tệ của danh mục).
 * Giá 24h trước: ưu tiên % 24h của nguồn (tiền số), không có thì giá đã lưu cách đây 24h. Không sản
 * phẩm nào tính được => null
 */
export const bienDong24h = (dsSanPham: ISanPhamBienDong[]): number | null => {
  let tong = 0;
  let coSo = false;
  dsSanPham.forEach(({ soLuong, giaHienTai, phanTram24h, giaTruoc }) => {
    if (giaHienTai === null || !soLuong) return;
    const truoc =
      phanTram24h !== null && phanTram24h > -100 ? giaHienTai / (1 + phanTram24h / 100) : giaTruoc;
    if (truoc === null) return;
    tong += soLuong * (giaHienTai - truoc);
    coSo = true;
  });
  return coSo ? tong : null;
};

/** Số liệu 1 danh mục (tiền tệ của danh mục) để cộng vào tổng tài sản */
export interface IDanhMucTong {
  loai: TLoaiDauTu;
  tienTe: ETIEN_TE;
  giaTri: number;
  tongVon: number;
  laiDaChot: number;
  bienDong24h: number | null;
}

export interface ITongTaiSan {
  /** Tổng giá trị đang giữ (đồng) */
  giaTri: number;
  tongVon: number;
  laiTamTinh: number;
  phanTram: number;
  laiDaChot: number;
  bienDong24h: number | null;
  /** % biến động 24h so với giá trị 24h trước */
  phanTram24h: number | null;
  /** Tỷ trọng từng danh mục (giá trị > 0), lớn trước */
  phanBo: { loai: TLoaiDauTu; giaTri: number; phanTram: number }[];
  /** Danh mục chưa quy ra đồng được (tiền số chưa có tỷ giá USDT) => không cộng vào tổng */
  dsThieuTyGia: TLoaiDauTu[];
}

/**
 * Cộng các danh mục ra đồng: danh mục USDT nhân tỷ giá USDT/VND, chưa có tỷ giá thì bỏ ra khỏi tổng
 * và ghi vào dsThieuTyGia
 */
export const tongTaiSan = (dsDanhMuc: IDanhMucTong[], tyGiaUsdt: number | null): ITongTaiSan => {
  let giaTri = 0;
  let tongVon = 0;
  let laiDaChot = 0;
  let bienDong: number | null = null;
  const theoLoai: ITongTaiSan['phanBo'] = [];
  const dsThieuTyGia: TLoaiDauTu[] = [];

  dsDanhMuc.forEach((dm) => {
    const heSo = dm.tienTe === ETIEN_TE.USDT ? tyGiaUsdt : 1;
    if (!heSo) {
      dsThieuTyGia.push(dm.loai);
      return;
    }
    giaTri += dm.giaTri * heSo;
    tongVon += dm.tongVon * heSo;
    laiDaChot += dm.laiDaChot * heSo;
    if (dm.bienDong24h !== null) bienDong = (bienDong ?? 0) + dm.bienDong24h * heSo;
    if (dm.giaTri > 0) theoLoai.push({ loai: dm.loai, giaTri: dm.giaTri * heSo, phanTram: 0 });
  });

  const laiTamTinh = giaTri - tongVon;
  const giaTriTruoc = bienDong !== null ? giaTri - bienDong : 0;
  return {
    giaTri,
    tongVon,
    laiTamTinh,
    phanTram: tongVon ? (laiTamTinh / tongVon) * 100 : 0,
    laiDaChot,
    bienDong24h: bienDong,
    phanTram24h: bienDong !== null && giaTriTruoc > 0 ? (bienDong / giaTriTruoc) * 100 : null,
    phanBo: theoLoai
      .map((item) => ({ ...item, phanTram: giaTri ? (item.giaTri / giaTri) * 100 : 0 }))
      .sort((a, b) => b.giaTri - a.giaTri),
    dsThieuTyGia,
  };
};
