import { EVUNG_LUONG } from '../src/features/Salary/services/SocialInsurance.enum';
import {
  tinhLuongTuGross,
  tinhLuongTuNet,
  tinhThueLuyTien,
} from '../src/features/Salary/utils/salaryCalculator';

const TR = 1_000_000;
// 06/2026: lương cơ sở 2,34tr => trần BHXH 46,8tr; vùng I 5,31tr => trần BHTN 106,2tr
const THAM_SO = { soNguoiPhuThuoc: 0, vung: EVUNG_LUONG.I, luongDongBh: null, thang: '2026-06' };

describe('features/Salary/utils/salaryCalculator', () => {
  it('tinhThueLuyTien: biểu 5 bậc từ 2026, 7 bậc trước đó', () => {
    expect(tinhThueLuyTien(0, '2026-06').thue).toBe(0);
    expect(tinhThueLuyTien(11.35 * TR, '2026-06').thue).toBeCloseTo(0.635 * TR);
    const { thue, thueTheoBac } = tinhThueLuyTien(120 * TR, '2026-06');
    // 0,5 + 2 + 6 + 12 + 20×35% = 27,5tr
    expect(thue).toBeCloseTo(27.5 * TR);
    expect(thueTheoBac.map((item) => item.thueSuat)).toEqual([5, 10, 20, 30, 35]);
    // Biểu cũ: 5tr×5% + 5tr×10% + 2tr×15% = 1,05tr
    expect(tinhThueLuyTien(12 * TR, '2025-06').thue).toBeCloseTo(1.05 * TR);
  });

  it('tinhLuongTuGross: lương 30tr, không người phụ thuộc', () => {
    const kq = tinhLuongTuGross(30 * TR, THAM_SO);
    expect(kq.nguoiLaoDong.tong).toBeCloseTo(3.15 * TR); // 10,5%
    expect(kq.thuNhapTinhThue).toBeCloseTo(11.35 * TR); // 30 - 3,15 - 15,5
    expect(kq.thue).toBeCloseTo(0.635 * TR);
    expect(kq.net).toBeCloseTo(26.215 * TR);
    expect(kq.congTy.tong).toBeCloseTo(6.45 * TR); // 21,5%
    expect(kq.tongChiPhiCongTy).toBeCloseTo(36.45 * TR);
    expect(kq.biGioiHanTranBhxh).toBe(false);
  });

  it('tinhLuongTuGross: lương cao vượt trần BHXH, 2 người phụ thuộc', () => {
    const kq = tinhLuongTuGross(100 * TR, { ...THAM_SO, soNguoiPhuThuoc: 2 });
    // BHXH 8% + BHYT 1,5% trên 46,8tr; BHTN 1% trên 100tr (dưới trần 106,2tr)
    expect(kq.nguoiLaoDong.bhxh).toBeCloseTo(3.744 * TR);
    expect(kq.nguoiLaoDong.bhyt).toBeCloseTo(0.702 * TR);
    expect(kq.nguoiLaoDong.bhtn).toBeCloseTo(1 * TR);
    expect(kq.biGioiHanTranBhxh).toBe(true);
    expect(kq.biGioiHanTranBhtn).toBe(false);
    expect(kq.giamTruPhuThuoc).toBe(12.4 * TR);
    // 100 - 5,446 - 15,5 - 12,4 = 66,654 => 0,5 + 2 + 6 + 6,654×30%
    expect(kq.thue).toBeCloseTo(10.4962 * TR);
    expect(kq.net).toBeCloseTo(84.0578 * TR);
  });

  it('tinhLuongTuGross: đóng bảo hiểm trên mức lương khác, thu nhập dưới mức chịu thuế', () => {
    const kq = tinhLuongTuGross(15 * TR, { ...THAM_SO, luongDongBh: 6 * TR });
    expect(kq.nguoiLaoDong.tong).toBeCloseTo(0.63 * TR);
    expect(kq.thue).toBe(0);
    expect(kq.net).toBeCloseTo(14.37 * TR);
  });

  it('tinhLuongTuGross: tính thuế theo lương đóng bảo hiểm', () => {
    const thamSo = { ...THAM_SO, luongDongBh: 20 * TR, thueTheoLuongDongBh: true };
    const kq = tinhLuongTuGross(40 * TR, thamSo);
    // Bảo hiểm 10,5% × 20tr = 2,1tr; tính thuế 20 - 2,1 - 15,5 = 2,4tr => 5% = 120k
    expect(kq.nguoiLaoDong.tong).toBeCloseTo(2.1 * TR);
    expect(kq.thuNhapChiuThue).toBe(20 * TR);
    expect(kq.thuNhapTinhThue).toBeCloseTo(2.4 * TR);
    expect(kq.thue).toBeCloseTo(0.12 * TR);
    expect(kq.net).toBeCloseTo(37.78 * TR);
    expect(tinhLuongTuNet(kq.net, thamSo).gross).toBe(40 * TR);
    // Không bật cờ => vẫn tính thuế trên gross
    expect(tinhLuongTuGross(40 * TR, { ...THAM_SO, luongDongBh: 20 * TR }).thuNhapChiuThue).toBe(
      40 * TR
    );
  });

  it('tinhLuongTuNet: quy đổi ngược khớp với gross', () => {
    expect(tinhLuongTuNet(26_215_000, THAM_SO).gross).toBe(30 * TR);
    const kq = tinhLuongTuNet(50 * TR, { ...THAM_SO, soNguoiPhuThuoc: 1 });
    expect(kq.net).toBeGreaterThanOrEqual(50 * TR);
    expect(tinhLuongTuGross(kq.gross - 1, { ...THAM_SO, soNguoiPhuThuoc: 1 }).net).toBeLessThan(
      50 * TR
    );
  });
});
