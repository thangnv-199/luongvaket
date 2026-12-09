import moment from 'moment';
import { MONTH_FORMAT, MONTH_ISO_FORMAT } from 'src/constants';
// Chỉ import type (không kéo theo SQLite) để test được thuần JS
import type {
  IMucLuong,
  INhomCongTy,
  INoiLamViec,
  ITomTatCongViec,
  ITomTatLuong,
} from '../services/Work.type';

/** Gõ tháng: chỉ giữ số, tự chèn "/" => MM/YYYY */
export const formatThangKhiGo = (text: string) => {
  const so = text.replace(/\D/g, '').slice(0, 6);
  return so.length <= 2 ? so : `${so.slice(0, 2)}/${so.slice(2)}`;
};

/** MM/YYYY hợp lệ (strict) */
export const isThangHopLe = (thang: string) => moment(thang, MONTH_FORMAT, true).isValid();

/** MM/YYYY (hiển thị) => YYYY-MM (lưu DB). Rỗng => null */
export const thangHienThiSangIso = (thang: string) =>
  thang ? moment(thang, MONTH_FORMAT, true).format(MONTH_ISO_FORMAT) : null;

/** YYYY-MM (lưu DB) => MM/YYYY (hiển thị) */
export const isoSangThangHienThi = (iso?: string | null) =>
  iso ? moment(iso, MONTH_ISO_FORMAT).format(MONTH_FORMAT) : '';

/** Tháng hiện tại dạng YYYY-MM */
export const thangHienTaiIso = () => moment().format(MONTH_ISO_FORMAT);

/** YYYY-MM => số thứ tự tháng (để so sánh/cộng trừ) */
export const chiSoThang = (iso: string) => {
  const [nam, thang] = iso.split('-').map(Number);
  return nam * 12 + thang - 1;
};

/**
 * Khoảng tháng đã làm trọn [bắt đầu, kết thúc] (tính cả 2 đầu):
 * - Đã nghỉ: làm từ đầu tháng bắt đầu tới hết tháng kết thúc
 * - Đang làm: tháng hiện tại chưa trọn nên chỉ tính tới hết tháng trước
 *   (03/2022 – nay, hôm nay 12/2026 => 4 năm 9 tháng)
 */
export const khoangThang = (item: Pick<INoiLamViec, 'batDau' | 'ketThuc'>): [number, number] => [
  chiSoThang(item.batDau),
  item.ketThuc ? chiSoThang(item.ketThuc) : chiSoThang(thangHienTaiIso()) - 1,
];

/**
 * Tổng số tháng của nhiều khoảng, khoảng chồng nhau (làm song song) chỉ tính 1 lần.
 * Đã nghỉ tính cả tháng bắt đầu và tháng kết thúc: 03/2022 – 08/2022 = 6 tháng
 */
export const tongSoThang = (items: Pick<INoiLamViec, 'batDau' | 'ketThuc'>[]) => {
  const khoang = items
    .map(khoangThang)
    .filter(([dau, cuoi]) => cuoi >= dau) // mới vào làm trong tháng này => chưa đủ 1 tháng
    .sort((a, b) => a[0] - b[0]);
  let tong = 0;
  let hienTai: [number, number] | null = null;

  khoang.forEach(([dau, cuoi]) => {
    if (hienTai && dau <= hienTai[1] + 1) {
      hienTai[1] = Math.max(hienTai[1], cuoi);
      return;
    }
    if (hienTai) tong += hienTai[1] - hienTai[0] + 1;
    hienTai = [dau, cuoi];
  });
  if (hienTai) tong += hienTai[1] - hienTai[0] + 1;

  return tong;
};

/** 29 => "2 năm 5 tháng", 12 => "1 năm", 0 => "0 tháng" */
export const formatSoThang = (soThang: number) => {
  const nam = Math.floor(soThang / 12);
  const thang = soThang % 12;
  if (!nam) return `${thang} tháng`;
  return thang ? `${nam} năm ${thang} tháng` : `${nam} năm`;
};

/** "03/2022 – 08/2024" hoặc "03/2022 – Hiện tại" */
export const formatKhoangThoiGian = (item: Pick<INoiLamViec, 'batDau' | 'ketThuc'>) =>
  `${isoSangThangHienThi(item.batDau)} – ${
    item.ketThuc ? isoSangThangHienThi(item.ketThuc) : 'Hiện tại'
  }`;

/** Tên công ty để so sánh: bỏ khoảng trắng thừa, không phân biệt hoa thường */
export const chuanHoaTen = (ten: string) => ten.trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi');

/**
 * Gộp các vị trí liền nhau cùng 1 công ty (danh sách đã sắp xếp mới nhất trước).
 * Quay lại công ty cũ sau khi làm nơi khác => nhóm riêng, giữ đúng dòng thời gian
 */
export const nhomTheoCongTy = (list: INoiLamViec[]): INhomCongTy[] => {
  const nhom: INoiLamViec[][] = [];
  list.forEach((item) => {
    const cuoi = nhom[nhom.length - 1];
    if (cuoi && chuanHoaTen(cuoi[0].tenCongTy) === chuanHoaTen(item.tenCongTy)) {
      cuoi.push(item);
    } else {
      nhom.push([item]);
    }
  });

  return nhom.map((viTri) => ({
    tenCongTy: viTri[0].tenCongTy,
    viTri,
    soThang: tongSoThang(viTri),
    dangLam: viTri.some((item) => !item.ketThuc),
  }));
};

/** Tổng thời gian đi làm, số công ty, nơi làm lâu nhất, nơi đang làm */
export const tomTatCongViec = (list: INoiLamViec[]): ITomTatCongViec => {
  const theoCongTy = new Map<string, INoiLamViec[]>();
  list.forEach((item) => {
    const key = chuanHoaTen(item.tenCongTy);
    theoCongTy.set(key, [...(theoCongTy.get(key) ?? []), item]);
  });

  let lauNhat: ITomTatCongViec['lauNhat'] = null;
  theoCongTy.forEach((items) => {
    const soThang = tongSoThang(items);
    if (!lauNhat || soThang > lauNhat.soThang) {
      lauNhat = { tenCongTy: items[0].tenCongTy, soThang };
    }
  });

  return {
    tongSoThang: tongSoThang(list),
    soCongTy: theoCongTy.size,
    lauNhat,
    hienTai: list.filter((item) => !item.ketThuc),
  };
};

/* ---------------------------------- Lương --------------------------------- */

/** Thêm dấu chấm phân cách hàng nghìn: 25000000 => "25.000.000" */
const themDauCham = (so: string) => so.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Gõ số tiền: chỉ giữ số, bỏ số 0 đầu, tự chèn dấu chấm => "25.000.000" */
export const formatTienKhiGo = (text: string) =>
  themDauCham(text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12));

/** "25.000.000" => 25000000 (rỗng => 0) */
export const tienSangSo = (text: string) => Number(text.replace(/\D/g, '') || 0);

/** Số tiền hiển thị, ẩn => "••••••đ" */
export const formatLuong = (soTien: number, hien: boolean) =>
  hien ? `${themDauCham(String(Math.round(soTien)))}đ` : '••••••đ';

/** % thay đổi từ cũ sang mới, làm tròn số nguyên: 20tr => 25tr = 25 */
export const phanTramThayDoi = (moi: number, cu: number) =>
  cu ? Math.round(((moi - cu) / cu) * 100) : 0;

/** "+25%", "-5%", "0%" */
export const formatPhanTram = (phanTram: number) => `${phanTram > 0 ? '+' : ''}${phanTram}%`;

/** Gom mức lương theo vị trí (giữ thứ tự mới nhất trước như danh sách đầu vào) */
export const nhomLuongTheoViTri = (dsLuong: IMucLuong[]) => {
  const map = new Map<number, IMucLuong[]>();
  dsLuong.forEach((item) => {
    map.set(item.noiLamViecId, [...(map.get(item.noiLamViecId) ?? []), item]);
  });
  return map;
};

/**
 * % thay đổi của từng mức lương so với mức liền trước CÙNG loại (gross/net) của cùng vị trí.
 * dsLuongViTri: mới nhất trước. Không có mức trước cùng loại => không có key
 */
export const phanTramSoVoiMucTruoc = (dsLuongViTri: IMucLuong[]) => {
  const ketQua = new Map<number, number>();
  dsLuongViTri.forEach((item, index) => {
    const truoc = dsLuongViTri.slice(index + 1).find((cu) => cu.loai === item.loai);
    if (truoc) ketQua.set(item.id, phanTramThayDoi(item.soTien, truoc.soTien));
  });
  return ketQua;
};

/**
 * Lương hiện tại = mức mới nhất của vị trí đang làm (vị trí bắt đầu gần nhất có nhập lương).
 * % tăng = so với mức lương đầu tiên từng nhập cùng loại (gross/net). Đã nghỉ hết => null
 */
export const tomTatLuong = (dsNoiLamViec: INoiLamViec[], dsLuong: IMucLuong[]): ITomTatLuong => {
  const luongTheoViTri = nhomLuongTheoViTri(dsLuong);
  const hienTai =
    dsNoiLamViec
      .filter((item) => !item.ketThuc)
      .map((item) => luongTheoViTri.get(item.id)?.[0])
      .find(Boolean) ?? null;

  if (!hienTai) return { hienTai: null, phanTramTang: null };

  const dauTien = [...dsLuong].reverse().find((item) => item.loai === hienTai.loai);
  return {
    hienTai,
    phanTramTang:
      dauTien && dauTien.id !== hienTai.id ? phanTramThayDoi(hienTai.soTien, dauTien.soTien) : null,
  };
};
