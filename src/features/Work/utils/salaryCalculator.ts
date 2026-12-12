// Chỉ import type/hàm thuần (không kéo theo SQLite) để test được thuần JS
import type {
  IBaoHiemBen,
  IKetQuaTinhLuong,
  IThamSoTinhLuong,
  IThueTheoBac,
} from '../services/SalaryCalculator.type';
import { LUONG_TOI_THIEU_VUNG } from '../services/SocialInsurance.enum';
import type { ITyLeDongBen } from '../services/SocialInsurance.enum';
import { BIEU_THUE_TNCN, GIAM_TRU_GIA_CANH, HE_SO_TRAN_BHTN } from '../services/Tax.enum';
import { thangHienTaiIso } from './index';
import { mucTranTheoThang, tyLeDongTheoThang } from './socialInsurance';

/** Dòng cuối có tuThang <= thang trong bảng tăng dần theo tuThang. Trước mốc đầu => mốc đầu */
const dongApDung = <T extends { tuThang: string }>(bang: T[], thang: string): T => {
  for (let i = bang.length - 1; i >= 0; i--) {
    if (bang[i].tuThang <= thang) return bang[i];
  }
  return bang[0];
};

/** Thuế TNCN theo biểu lũy tiến từng phần của tháng, kèm thuế từng bậc có thu nhập */
export const tinhThueLuyTien = (thuNhapTinhThue: number, thang = thangHienTaiIso()) => {
  const { bac } = dongApDung(BIEU_THUE_TNCN, thang);
  const thueTheoBac: IThueTheoBac[] = [];
  let tu = 0;
  for (const { den, thueSuat } of bac) {
    if (thuNhapTinhThue <= tu) break;
    const thuNhapTrongBac = Math.min(thuNhapTinhThue, den ?? Infinity) - tu;
    thueTheoBac.push({
      tu,
      den,
      thueSuat,
      thuNhapTrongBac,
      thue: (thuNhapTrongBac * thueSuat) / 100,
    });
    tu = den ?? Infinity;
  }
  return { thue: thueTheoBac.reduce((tong, item) => tong + item.thue, 0), thueTheoBac };
};

/** Bảo hiểm 1 bên: BHXH, BHYT trên lương đã áp trần BHXH; BHTN trên lương đã áp trần BHTN */
const tinhBaoHiem = (luongBhxh: number, luongBhtn: number, tyLe: ITyLeDongBen): IBaoHiemBen => {
  const bhxh = (luongBhxh * tyLe.bhxh) / 100;
  const bhyt = (luongBhxh * tyLe.bhyt) / 100;
  const bhtn = (luongBhtn * tyLe.bhtn) / 100;
  return { bhxh, bhyt, bhtn, tong: bhxh + bhyt + bhtn };
};

/**
 * Lương gross => net (VNĐ/tháng), người lao động cư trú, hợp đồng >= 3 tháng:
 * - Bảo hiểm người lao động: BHXH 8% + BHYT 1,5% trên lương đóng (tối đa 20 × lương cơ sở),
 *   BHTN 1% (tối đa 20 × lương tối thiểu vùng). Lương đóng mặc định = gross
 * - Thu nhập tính thuế = gross - bảo hiểm - giảm trừ bản thân - giảm trừ người phụ thuộc
 *   (coi toàn bộ gross là thu nhập chịu thuế, chưa trừ phụ cấp miễn thuế). Cờ
 *   `thueTheoLuongDongBh` + có `luongDongBh` => thay gross bằng lương đóng bảo hiểm (lương thực tế
 *   khai với cơ quan bảo hiểm/thuế khác lương hợp đồng)
 * - Thuế theo biểu lũy tiến; net = gross - bảo hiểm - thuế
 */
export const tinhLuongTuGross = (gross: number, thamSo: IThamSoTinhLuong): IKetQuaTinhLuong => {
  const thang = thamSo.thang ?? thangHienTaiIso();
  const luongDongBh = thamSo.luongDongBh ?? gross;
  const tranBhxh = mucTranTheoThang(thang);
  const tranBhtn =
    dongApDung(LUONG_TOI_THIEU_VUNG, thang).mucTheoVung[thamSo.vung] * HE_SO_TRAN_BHTN;
  const luongBhxh = Math.min(luongDongBh, tranBhxh);
  const luongBhtn = Math.min(luongDongBh, tranBhtn);
  const tyLe = tyLeDongTheoThang(thang);

  const nguoiLaoDong = tinhBaoHiem(luongBhxh, luongBhtn, tyLe.nguoiLaoDong);
  const congTy = tinhBaoHiem(luongBhxh, luongBhtn, tyLe.congTy);

  const giamTru = dongApDung(GIAM_TRU_GIA_CANH, thang);
  const thuNhapChiuThue =
    thamSo.thueTheoLuongDongBh && thamSo.luongDongBh !== null ? thamSo.luongDongBh : gross;
  const thuNhapTruocThue = Math.max(0, thuNhapChiuThue - nguoiLaoDong.tong);
  const giamTruBanThan = giamTru.banThan;
  const giamTruPhuThuoc = giamTru.nguoiPhuThuoc * thamSo.soNguoiPhuThuoc;
  const thuNhapTinhThue = Math.max(0, thuNhapTruocThue - giamTruBanThan - giamTruPhuThuoc);
  const { thue, thueTheoBac } = tinhThueLuyTien(thuNhapTinhThue, thang);

  return {
    gross,
    net: gross - nguoiLaoDong.tong - thue,
    luongDongBh,
    biGioiHanTranBhxh: luongDongBh > tranBhxh,
    biGioiHanTranBhtn: luongDongBh > tranBhtn,
    nguoiLaoDong,
    congTy,
    thuNhapChiuThue,
    thuNhapTruocThue,
    giamTruBanThan,
    giamTruPhuThuoc,
    thuNhapTinhThue,
    thue,
    thueTheoBac,
    tongChiPhiCongTy: gross + congTy.tong,
  };
};

/**
 * Lương net => gross: tìm gross nhỏ nhất (làm tròn đồng) có net >= net cần. Net tăng dần theo gross
 * nên tìm nhị phân
 */
export const tinhLuongTuNet = (net: number, thamSo: IThamSoTinhLuong): IKetQuaTinhLuong => {
  let thap = Math.floor(net);
  // Mỗi đồng gross giữ lại ít nhất 1 - 10,5% - 35% => gross <= net / 0,545
  let cao = Math.ceil(net * 2) + 1_000;
  while (thap < cao) {
    const giua = Math.floor((thap + cao) / 2);
    if (tinhLuongTuGross(giua, thamSo).net >= net) cao = giua;
    else thap = giua + 1;
  }
  return tinhLuongTuGross(thap, thamSo);
};
