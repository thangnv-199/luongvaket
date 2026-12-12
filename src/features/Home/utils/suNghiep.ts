// Hàm thuần cho thẻ Sự nghiệp + lời chúc kỷ niệm ở Trang chủ (không kéo theo SQLite) để test được:
// __tests__/homeSuNghiep.test.ts
import { ELOAI_MOC_SU_NGHIEP, MOC_THAM_NIEN_NAM } from 'src/features/Salary/services/Career.enum';
import type { IMocSuNghiep } from 'src/features/Salary/services/Career.type';
import type { INhomCongTy, INoiLamViec } from 'src/features/Salary/services/Salary.type';
import {
  chiSoThang,
  nhomTheoCongTy,
  thangHienTaiIso,
  tongSoThang,
} from 'src/features/Salary/utils';
import { chiSoSangThangIso } from 'src/features/Salary/utils/income';

/** Mốc sắp tới: tròn N năm đi làm (thâm niên) hoặc tròn N năm ở công ty đang làm */
export interface IMocSapToi {
  loai: 'tham_nien' | 'ky_niem_cong_ty';
  tieuDe: string;
  thang: string; // YYYY-MM, tháng đạt mốc
  conThang: number; // >= 1
  tienDo: number; // 0..1
}

export interface ISuNghiepHienTai {
  dangLam: boolean;
  /** Vị trí đang làm (mới nhất) hoặc vị trí gần nhất khi đã nghỉ hết */
  viTri: INoiLamViec | null;
  /** Công ty đang làm / gần nhất (các vị trí liền nhau cùng công ty gộp lại) */
  congTy: INhomCongTy | null;
  /** Tổng thời gian đi làm (tháng làm trọn, không tính trùng) */
  tongSoThang: number;
  /** Gần nhất trước (thâm niên trước kỷ niệm công ty nếu cùng tháng) */
  dsMocSapToi: IMocSapToi[];
  /** Lời chúc cho mốc rơi vào tháng này */
  dsKyNiem: string[];
}

/**
 * Sự nghiệp hiện tại cho Trang chủ (danh sách nơi làm việc mới nhất trước, như API):
 * - Thâm niên: đang làm thì tháng này cũng tính là 1 tháng đi làm (giống mốc thâm niên trên
 *   Timeline: tháng làm đủ N năm), mốc theo MOC_THAM_NIEN_NAM
 * - Kỷ niệm công ty: tròn mỗi năm làm ở công ty đang làm, cùng cách tính (vào 03/2024 => 02/2027
 *   tròn 3 năm). Trùng tháng + số năm với thâm niên (chỉ làm 1 nơi) => chỉ giữ thâm niên
 * Đã nghỉ hết => không có mốc sắp tới / kỷ niệm
 */
export const phanTichSuNghiep = (dsNoiLamViec: INoiLamViec[]): ISuNghiepHienTai => {
  const dsNhom = nhomTheoCongTy(dsNoiLamViec);
  const nhomDangLam = dsNhom.find((item) => item.dangLam) ?? null;
  const congTy = nhomDangLam ?? dsNhom[0] ?? null;
  const viTri = congTy ? congTy.viTri.find((item) => !item.ketThuc) ?? congTy.viTri[0] : null;
  const tong = tongSoThang(dsNoiLamViec);
  const ketQua: ISuNghiepHienTai = {
    dangLam: !!nhomDangLam,
    viTri,
    congTy,
    tongSoThang: tong,
    dsMocSapToi: [],
    dsKyNiem: [],
  };
  if (!nhomDangLam) return ketQua;

  const hienTai = chiSoThang(thangHienTaiIso());

  // Số tháng đã làm kể cả tháng này: tổng thời gian đi làm / ở công ty đang làm
  const daLam = tong + 1;
  const daLamCongTy = nhomDangLam.soThang + 1;

  // Thâm niên
  const namTiep = MOC_THAM_NIEN_NAM.find((nam) => nam * 12 > daLam);
  const namThamNienThangNay =
    daLam % 12 === 0 && MOC_THAM_NIEN_NAM.includes(daLam / 12) ? daLam / 12 : null;
  if (namThamNienThangNay) {
    ketQua.dsKyNiem.push(`Tháng này bạn tròn ${namThamNienThangNay} năm đi làm`);
  }
  if (namTiep) {
    const conThang = namTiep * 12 - daLam;
    ketQua.dsMocSapToi.push({
      loai: 'tham_nien',
      tieuDe: `Tròn ${namTiep} năm đi làm`,
      thang: chiSoSangThangIso(hienTai + conThang),
      conThang,
      tienDo: daLam / (namTiep * 12),
    });
  }

  // Kỷ niệm công ty đang làm: trùng tháng + số năm với thâm niên (chỉ làm 1 nơi) => bỏ
  const soNamCongTy = Math.floor(daLamCongTy / 12);
  if (daLamCongTy % 12 === 0 && soNamCongTy !== namThamNienThangNay) {
    ketQua.dsKyNiem.push(`Tháng này bạn tròn ${soNamCongTy} năm làm ở ${nhomDangLam.tenCongTy}`);
  }
  const conThangCongTy = (soNamCongTy + 1) * 12 - daLamCongTy;
  if (!(namTiep === soNamCongTy + 1 && namTiep * 12 - daLam === conThangCongTy)) {
    ketQua.dsMocSapToi.push({
      loai: 'ky_niem_cong_ty',
      tieuDe: `Tròn ${soNamCongTy + 1} năm ở ${nhomDangLam.tenCongTy}`,
      thang: chiSoSangThangIso(hienTai + conThangCongTy),
      conThang: conThangCongTy,
      tienDo: (daLamCongTy % 12) / 12,
    });
  }

  ketQua.dsMocSapToi.sort((a, b) => a.conThang - b.conThang);
  return ketQua;
};

/** Mốc gần nhất đã qua trên Timeline (mới nhất trước), bỏ khoảng nghỉ và mốc tự thêm ở tương lai */
export const mocGanDay = (dsMoc: IMocSuNghiep[], soLuong = 2) => {
  const thangNay = thangHienTaiIso();
  return dsMoc
    .filter((moc) => moc.thang <= thangNay && moc.loai !== ELOAI_MOC_SU_NGHIEP.KHOANG_NGHI)
    .slice(0, soLuong);
};

/** Còn bao lâu: 1 => "Tháng sau", 14 => "Còn 1 năm 2 tháng" */
export const formatConThang = (conThang: number) => {
  if (conThang === 1) return 'Tháng sau';
  const nam = Math.floor(conThang / 12);
  const thang = conThang % 12;
  if (!nam) return `Còn ${thang} tháng`;
  return `Còn ${nam} năm${thang ? ` ${thang} tháng` : ''}`;
};
