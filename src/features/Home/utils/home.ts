// Hàm thuần của Trang chủ (không kéo theo SQLite) để test được: __tests__/homeUtils.test.ts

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

/**
 * % biến động 24h so với giá trị 24h trước (giá trị hiện tại - biến động). Không có biến động / giá
 * trị trước <= 0 => null
 */
export const phanTramBienDong = (bienDong: number | null, giaTri: number): number | null => {
  if (bienDong === null) return null;
  const truoc = giaTri - bienDong;
  return truoc > 0 ? (bienDong / truoc) * 100 : null;
};
