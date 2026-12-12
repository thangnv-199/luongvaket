// Hàm thuần cho Việc cần chú ý + lời chúc sinh nhật ở Trang chủ (không kéo theo SQLite) để test được:
// __tests__/homeNhacViec.test.ts
import {
  EQUAN_HE_PHU_THUOC,
  TUOI_CON_PHU_THUOC,
} from 'src/features/Salary/services/Dependent.enum';
import type { INguoiPhuThuoc } from 'src/features/Salary/services/Dependent.type';

/** Nhắc thẻ BHYT trước khi hết hạn bao nhiêu ngày */
export const NGAY_NHAC_THE_BHYT = 30;
/** Nhắc người phụ thuộc trước / sau mốc (kết thúc giảm trừ, con đủ 18 tuổi) bao nhiêu tháng */
export const THANG_NHAC_PHU_THUOC = 2;

const dauNgay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** "YYYY-MM-DD" => Date lúc 0 giờ (giờ máy), sai định dạng => null */
const docNgay = (ngay: string | null | undefined) => {
  const [nam, thang, ngayTrongThang] = (ngay ?? '').split('-').map(Number);
  if (!nam || !thang || !ngayTrongThang) return null;
  return new Date(nam, thang - 1, ngayTrongThang);
};

const chiSoThang = (iso: string) => {
  const [nam, thang] = iso.split('-').map(Number);
  return nam * 12 + thang - 1;
};

/** "YYYY-MM-DD" => "DD/MM/YYYY" */
export const ngayHienThi = (ngay: string) => ngay.split('-').reverse().join('/');

/**
 * Thẻ BHYT: đã hết hạn (ngày hết hạn trước hôm nay) hoặc còn <= NGAY_NHAC_THE_BHYT ngày (0 = hết hạn
 * hôm nay). Chưa nhập hạn / còn xa => null
 */
export const nhacTheBhyt = (
  hanTheBhyt: string | null | undefined,
  homNay: Date = new Date()
): { daHetHan: boolean; conNgay: number } | null => {
  const han = docNgay(hanTheBhyt);
  if (!han) return null;
  const conNgay = Math.round((han.getTime() - dauNgay(homNay).getTime()) / 86400000);
  if (conNgay < 0) return { daHetHan: true, conNgay };
  return conNgay <= NGAY_NHAC_THE_BHYT ? { daHetHan: false, conNgay } : null;
};

export interface INhacPhuThuoc {
  nguoi: INguoiPhuThuoc;
  /** ketThuc: sắp hết tháng giảm trừ đã nhập; du18: con (chưa nhập tháng kết thúc) đủ 18 tuổi */
  loai: 'ket_thuc' | 'du_18';
  /** Tháng mốc YYYY-MM: tháng kết thúc giảm trừ / tháng đủ 18 tuổi */
  thang: string;
}

/**
 * Người phụ thuộc cần xem lại (trong khoảng THANG_NHAC_PHU_THUOC tháng quanh mốc):
 * - Đã nhập tháng kết thúc giảm trừ: từ 2 tháng trước đến hết tháng đó
 * - Con chưa nhập tháng kết thúc, đủ 18 tuổi từ 2 tháng trước đến 2 tháng sau (lớn hơn chỉ được
 *   giảm trừ nếu còn đi học / khuyết tật, người dùng cần tự xác nhận hoặc nhập tháng kết thúc)
 * Bỏ qua người chưa bắt đầu / đã kết thúc giảm trừ
 */
export const nhacNguoiPhuThuoc = (
  dsNguoiPhuThuoc: INguoiPhuThuoc[],
  homNay: Date = new Date()
): INhacPhuThuoc[] => {
  const hienTai = homNay.getFullYear() * 12 + homNay.getMonth();
  const ketQua: INhacPhuThuoc[] = [];
  dsNguoiPhuThuoc.forEach((nguoi) => {
    if (chiSoThang(nguoi.tuThang) > hienTai) return;
    if (nguoi.denThang) {
      const den = chiSoThang(nguoi.denThang);
      if (den >= hienTai && den - hienTai <= THANG_NHAC_PHU_THUOC) {
        ketQua.push({ nguoi, loai: 'ket_thuc', thang: nguoi.denThang });
      }
      return;
    }
    const sinh = docNgay(nguoi.ngaySinh);
    if (nguoi.quanHe !== EQUAN_HE_PHU_THUOC.CON || !sinh) return;
    const du18 = (sinh.getFullYear() + TUOI_CON_PHU_THUOC) * 12 + sinh.getMonth();
    if (Math.abs(du18 - hienTai) <= THANG_NHAC_PHU_THUOC) {
      const thang = `${Math.floor(du18 / 12)}-${String((du18 % 12) + 1).padStart(2, '0')}`;
      ketQua.push({ nguoi, loai: 'du_18', thang });
    }
  });
  return ketQua;
};

/**
 * Hôm nay là sinh nhật => tuổi tròn, không phải => null. Sinh 29/02 thì năm không nhuận mừng ngày
 * 28/02
 */
export const tuoiSinhNhat = (ngaySinh: string | null | undefined, homNay: Date = new Date()) => {
  const sinh = docNgay(ngaySinh);
  if (!sinh) return null;
  const nam = homNay.getFullYear();
  if (nam <= sinh.getFullYear()) return null;
  let thang = sinh.getMonth();
  let ngay = sinh.getDate();
  // Năm không nhuận: 29/02 => 28/02 (new Date(nam, 1, 29) tràn sang 01/03)
  if (thang === 1 && ngay === 29 && new Date(nam, 1, 29).getMonth() !== 1) {
    ngay = 28;
    thang = 1;
  }
  return homNay.getMonth() === thang && homNay.getDate() === ngay ? nam - sinh.getFullYear() : null;
};
