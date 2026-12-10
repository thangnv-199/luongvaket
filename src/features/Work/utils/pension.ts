// Chỉ import type/hàm thuần (không kéo theo SQLite) để test được thuần JS
import { EGIOI_TINH } from 'src/features/Account/services/Account.enum';
import {
  LUONG_CO_SO,
  SO_NAM_DONG_TOI_THIEU_HUU,
  SO_THANG_TRO_CAP_MOI_NAM_VUOT,
  TUOI_NGHI_HUU,
  TY_LE_HUU,
} from '../services/SocialInsurance.enum';
import type {
  IKichBanLuongHuu,
  IMucDongBhxh,
  IQuaTrinhDongBhxh,
  IThoiDiemNghiHuu,
  IUocTinhLuongHuu,
} from '../services/SocialInsurance.type';
import { chiSoThang, thangHienTaiIso } from './index';
import { chiSoSangThangIso, namCuaChiSo } from './income';
import {
  heSoTruotGiaTheoThang,
  lamTronNamDong,
  luongTheoThangDong,
  mucTranTheoThang,
} from './socialInsurance';

/** Tuổi nghỉ hưu (tháng) của người đủ tuổi trong năm `nam` */
export const tuoiNghiHuuTheoNam = (gioiTinh: EGIOI_TINH, nam: number) => {
  const quyDinh = gioiTinh === EGIOI_TINH.NU ? TUOI_NGHI_HUU.nu : TUOI_NGHI_HUU.nam;
  const soNamTang = Math.max(0, nam - TUOI_NGHI_HUU.namBatDauTang + 1);
  return Math.min(quyDinh.coSo + quyDinh.tangMoiNam * soNamTang, quyDinh.toiDa);
};

/**
 * Thời điểm nghỉ hưu: tuổi nghỉ hưu áp dụng theo năm đủ tuổi (Nghị định 135/2020), nên tìm năm Y
 * sao cho tháng sinh + tuổi nghỉ hưu của năm Y rơi đúng vào năm Y.
 * Vd. nam sinh 09/1961 => 60 tuổi 3 tháng, đủ tuổi 12/2021, hưởng từ 01/2022
 */
export const tinhThoiDiemNghiHuu = (
  ngaySinh: string, // YYYY-MM-DD
  gioiTinh: EGIOI_TINH,
  thangHienTai = chiSoThang(thangHienTaiIso())
): IThoiDiemNghiHuu => {
  const thangSinh = chiSoThang(ngaySinh.slice(0, 7));
  let tuoiThang = tuoiNghiHuuTheoNam(gioiTinh, namCuaChiSo(thangSinh));
  for (let nam = namCuaChiSo(thangSinh) + 50; nam <= namCuaChiSo(thangSinh) + 70; nam++) {
    const tuoi = tuoiNghiHuuTheoNam(gioiTinh, nam);
    if (namCuaChiSo(thangSinh + tuoi) === nam) {
      tuoiThang = tuoi;
      break;
    }
  }

  const thangDuTuoi = thangSinh + tuoiThang;
  return {
    thangDuTuoi: chiSoSangThangIso(thangDuTuoi),
    thangHuong: chiSoSangThangIso(thangDuTuoi + 1),
    tuoiThang,
    soThangConLai: Math.max(0, thangDuTuoi - thangHienTai),
    daDuTuoi: thangDuTuoi < thangHienTai,
  };
};

/** Số năm đóng để đạt tỷ lệ tối đa 75%: nữ 30 năm, nam 35 năm */
export const soNamDatToiDa = (gioiTinh: EGIOI_TINH) => {
  const moc = gioiTinh === EGIOI_TINH.NU ? TY_LE_HUU.nu : TY_LE_HUU.nam;
  return moc.soNamMoc + (TY_LE_HUU.toiDa - moc.tyLeMoc) / TY_LE_HUU.moiNam;
};

/** Tỷ lệ hưởng (%) theo số năm đóng đã làm tròn. Chưa đủ 15 năm => null */
export const tyLeHuongLuongHuu = (soNamTinh: number, gioiTinh: EGIOI_TINH) => {
  if (soNamTinh < SO_NAM_DONG_TOI_THIEU_HUU) return null;
  if (gioiTinh === EGIOI_TINH.NAM && soNamTinh < TY_LE_HUU.nam.soNamMoc) {
    const { soNamMoc, tyLeMoc, moiNam } = TY_LE_HUU.namDuoi20Nam;
    return tyLeMoc + (soNamTinh - soNamMoc) * moiNam;
  }
  const moc = gioiTinh === EGIOI_TINH.NU ? TY_LE_HUU.nu : TY_LE_HUU.nam;
  return Math.min(TY_LE_HUU.toiDa, moc.tyLeMoc + (soNamTinh - moc.soNamMoc) * TY_LE_HUU.moiNam);
};

/** Mức tham chiếu hiện tại (lương hưu không thấp hơn mức này) */
const mucThamChieuHienTai = () => LUONG_CO_SO[LUONG_CO_SO.length - 1].soTien;

/** Tính 1 kịch bản từ số tháng đóng + tổng lương đã điều chỉnh của các tháng có mức đóng */
const tinhKichBan = (
  soThangDong: number,
  tongLuongDieuChinh: number,
  soThangCoLuong: number,
  gioiTinh: EGIOI_TINH
): IKichBanLuongHuu => {
  const soNamTinh = lamTronNamDong(soThangDong);
  const tyLe = tyLeHuongLuongHuu(soNamTinh, gioiTinh);
  const mucBinhQuan = soThangCoLuong ? tongLuongDieuChinh / soThangCoLuong : 0;
  const theoTyLe = tyLe === null ? null : (mucBinhQuan * tyLe) / 100;
  const mucThamChieu = mucThamChieuHienTai();
  const soNamVuot = Math.max(0, soNamTinh - soNamDatToiDa(gioiTinh));

  return {
    soThangDong,
    soNamTinh,
    duDieuKien: tyLe !== null,
    soThangConThieu: Math.max(0, SO_NAM_DONG_TOI_THIEU_HUU * 12 - soThangDong),
    tyLe,
    mucBinhQuan,
    luongHuu: theoTyLe === null ? null : Math.max(theoTyLe, mucThamChieu),
    theoMucThamChieu: theoTyLe !== null && theoTyLe < mucThamChieu,
    soNamVuot,
    troCapMotLan: soNamVuot * SO_THANG_TRO_CAP_MOI_NAM_VUOT * mucBinhQuan,
  };
};

/**
 * Ước tính lương hưu (Luật BHXH 2024), lương do doanh nghiệp quyết định:
 * - Đã đóng: mỗi tháng dương lịch 1 lần (đóng 2 nơi => mức cao hơn), đang đóng => tới tháng trước;
 *   lương tháng = min(mức đóng, trần) × hệ số trượt giá năm đó
 * - Dừng đóng: chỉ tính thời gian đã đóng
 * - Đóng tiếp: thêm các tháng từ tháng này tới hết tháng đủ tuổi với mức đóng gần nhất, mỗi 12
 *   tháng tăng thêm tangLuongMoiNam %, theo giá trị tiền hiện nay (hệ số trượt giá 1, trần hiện tại)
 * - Lương hưu = tỷ lệ hưởng × bình quân, không thấp hơn mức tham chiếu
 */
export const uocTinhLuongHuu = ({
  ngaySinh,
  gioiTinh,
  dsQuaTrinh,
  dsMucDong,
  tangLuongMoiNam,
  thangHienTai = chiSoThang(thangHienTaiIso()),
}: {
  ngaySinh: string;
  gioiTinh: EGIOI_TINH;
  dsQuaTrinh: IQuaTrinhDongBhxh[];
  dsMucDong: IMucDongBhxh[];
  tangLuongMoiNam: number; // %
  thangHienTai?: number;
}): IUocTinhLuongHuu => {
  const nghiHuu = tinhThoiDiemNghiHuu(ngaySinh, gioiTinh, thangHienTai);
  // Chỉ các tháng trước tháng hiện tại (đang đóng => tới tháng trước)
  const luongTheoThang = new Map(
    [...luongTheoThangDong(dsQuaTrinh, dsMucDong)].filter(([chiSo]) => chiSo < thangHienTai)
  );

  let tongLuongDieuChinh = 0;
  let soThangCoLuong = 0;
  let thangCoLuongCuoi = -1;
  let mucDongGanNhat: number | null = null;
  luongTheoThang.forEach((soTien, chiSo) => {
    if (soTien === null) return;
    const thang = chiSoSangThangIso(chiSo);
    tongLuongDieuChinh += Math.min(soTien, mucTranTheoThang(thang)) * heSoTruotGiaTheoThang(thang);
    soThangCoLuong++;
    if (chiSo > thangCoLuongCuoi) {
      thangCoLuongCuoi = chiSo;
      mucDongGanNhat = soTien;
    }
  });
  const soThangDaDong = luongTheoThang.size;

  const dungDong = tinhKichBan(soThangDaDong, tongLuongDieuChinh, soThangCoLuong, gioiTinh);
  const soThangDatToiDa = soNamDatToiDa(gioiTinh) * 12;

  let dongTiep: IKichBanLuongHuu | null = null;
  let thangDatToiDa: string | null = null;
  if (!nghiHuu.daDuTuoi && mucDongGanNhat !== null) {
    const thangDuTuoi = chiSoThang(nghiHuu.thangDuTuoi);
    const tran = mucTranTheoThang(chiSoSangThangIso(thangHienTai));
    let tongTiep = tongLuongDieuChinh;
    let soThangTiep = 0;
    for (let chiSo = thangHienTai; chiSo <= thangDuTuoi; chiSo++) {
      if (luongTheoThang.has(chiSo)) continue; // tháng đã có trong quá trình đóng
      const heSoTang = (1 + tangLuongMoiNam / 100) ** Math.floor((chiSo - thangHienTai) / 12);
      tongTiep += Math.min(mucDongGanNhat * heSoTang, tran);
      soThangTiep++;
      if (soThangDaDong + soThangTiep === soThangDatToiDa) {
        thangDatToiDa = chiSoSangThangIso(chiSo);
      }
    }
    dongTiep = tinhKichBan(
      soThangDaDong + soThangTiep,
      tongTiep,
      soThangCoLuong + soThangTiep,
      gioiTinh
    );
  }

  return {
    nghiHuu,
    dungDong,
    dongTiep,
    mucDongGanNhat,
    thangDatToiDa,
    daDatToiDa: soThangDaDong >= soThangDatToiDa,
    soThangThieuLuong: soThangDaDong - soThangCoLuong,
  };
};

/** 744 => "62 tuổi", 723 => "60 tuổi 3 tháng" */
export const formatTuoi = (tuoiThang: number) => {
  const thang = tuoiThang % 12;
  return `${Math.floor(tuoiThang / 12)} tuổi${thang ? ` ${thang} tháng` : ''}`;
};

/** 44.5 => "44,5%" */
export const formatTyLe = (tyLe: number) => `${String(tyLe).replace('.', ',')}%`;
