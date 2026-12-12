import { EGIOI_TINH } from '../src/features/Account/services/Account.enum';
import { LUONG_CO_SO } from '../src/features/Salary/services/SocialInsurance.enum';
import type {
  IMucDongBhxh,
  IQuaTrinhDongBhxh,
} from '../src/features/Salary/services/SocialInsurance.type';
import { chiSoThang } from '../src/features/Salary/utils';
import {
  soNamDatToiDa,
  tinhThoiDiemNghiHuu,
  tyLeHuongLuongHuu,
  uocTinhLuongHuu,
} from '../src/features/Salary/utils/pension';

const TR = 1_000_000;
const THANG_HIEN_TAI = chiSoThang('2026-03');

const quaTrinh = (id: number, batDau: string, ketThuc: string | null): IQuaTrinhDongBhxh => ({
  id,
  noiLamViecId: null,
  donVi: 'ABC',
  batDau,
  ketThuc,
  ghiChu: null,
  taoLuc: '',
  capNhatLuc: '',
});

const mucDong = (
  id: number,
  quaTrinhDongId: number,
  tuThang: string,
  soTien: number
): IMucDongBhxh => ({ id, quaTrinhDongId, tuThang, soTien, ghiChu: null, taoLuc: '' });

describe('features/Salary/utils/pension', () => {
  it('tinhThoiDiemNghiHuu theo lộ trình Nghị định 135/2020', () => {
    // Nam sinh 01/1961: đủ tuổi năm 2021 => 60 tuổi 3 tháng
    expect(tinhThoiDiemNghiHuu('1961-01-10', EGIOI_TINH.NAM, THANG_HIEN_TAI)).toMatchObject({
      thangDuTuoi: '2021-04',
      thangHuong: '2021-05',
      tuoiThang: 723,
      daDuTuoi: true,
      soThangConLai: 0,
    });
    // Nam sinh 10/1961: 60 tuổi 3 tháng rơi sang 2022 => áp tuổi năm 2022 (60 tuổi 6 tháng)
    expect(tinhThoiDiemNghiHuu('1961-10-01', EGIOI_TINH.NAM, THANG_HIEN_TAI)).toMatchObject({
      thangDuTuoi: '2022-04',
      thangHuong: '2022-05',
      tuoiThang: 726,
    });
    // Nam sinh 1990: 62 tuổi
    expect(tinhThoiDiemNghiHuu('1990-05-15', EGIOI_TINH.NAM, THANG_HIEN_TAI)).toMatchObject({
      thangDuTuoi: '2052-05',
      thangHuong: '2052-06',
      tuoiThang: 62 * 12,
      daDuTuoi: false,
      soThangConLai: chiSoThang('2052-05') - THANG_HIEN_TAI,
    });
    // Nữ sinh 1980: 60 tuổi
    expect(tinhThoiDiemNghiHuu('1980-01-20', EGIOI_TINH.NU, THANG_HIEN_TAI)).toMatchObject({
      thangDuTuoi: '2040-01',
      tuoiThang: 60 * 12,
    });
  });

  it('tyLeHuongLuongHuu theo giới tính và số năm', () => {
    expect(tyLeHuongLuongHuu(14.5, EGIOI_TINH.NU)).toBeNull();
    expect(tyLeHuongLuongHuu(15, EGIOI_TINH.NU)).toBe(45);
    expect(tyLeHuongLuongHuu(20, EGIOI_TINH.NU)).toBe(55);
    expect(tyLeHuongLuongHuu(30, EGIOI_TINH.NU)).toBe(75);
    expect(tyLeHuongLuongHuu(35, EGIOI_TINH.NU)).toBe(75);
    expect(tyLeHuongLuongHuu(15, EGIOI_TINH.NAM)).toBe(40);
    expect(tyLeHuongLuongHuu(18, EGIOI_TINH.NAM)).toBe(43);
    expect(tyLeHuongLuongHuu(19.5, EGIOI_TINH.NAM)).toBe(44.5);
    expect(tyLeHuongLuongHuu(20, EGIOI_TINH.NAM)).toBe(45);
    expect(tyLeHuongLuongHuu(35, EGIOI_TINH.NAM)).toBe(75);
    expect(soNamDatToiDa(EGIOI_TINH.NAM)).toBe(35);
    expect(soNamDatToiDa(EGIOI_TINH.NU)).toBe(30);
  });

  it('uocTinhLuongHuu: dừng đóng chưa đủ 15 năm, đóng tiếp tới khi nghỉ hưu', () => {
    const thamSo = {
      ngaySinh: '1990-05-15',
      gioiTinh: EGIOI_TINH.NAM,
      dsQuaTrinh: [quaTrinh(1, '2016-01', null)],
      dsMucDong: [mucDong(1, 1, '2016-01', 10 * TR)],
      thangHienTai: THANG_HIEN_TAI,
    };
    const kq = uocTinhLuongHuu({ ...thamSo, tangLuongMoiNam: 0 });

    // Đã đóng 01/2016 – 02/2026 = 122 tháng
    expect(kq.dungDong).toMatchObject({
      soThangDong: 122,
      duDieuKien: false,
      soThangConThieu: 58,
      tyLe: null,
      luongHuu: null,
    });
    expect(kq.mucDongGanNhat).toBe(10 * TR);

    // Đóng tiếp 03/2026 – 05/2052 = 315 tháng => 437 tháng = 36 năm 5 tháng => 36,5 năm
    const dongTiep = kq.dongTiep!;
    expect(dongTiep.soThangDong).toBe(437);
    expect(dongTiep.soNamTinh).toBe(36.5);
    expect(dongTiep.tyLe).toBe(75);
    expect(dongTiep.luongHuu).toBeCloseTo(dongTiep.mucBinhQuan * 0.75);
    expect(dongTiep.soNamVuot).toBe(1.5);
    expect(dongTiep.troCapMotLan).toBeCloseTo(dongTiep.mucBinhQuan * 0.75);
    // Đủ 35 năm (420 tháng) ở tháng thứ 298 tính từ 03/2026
    expect(kq.thangDatToiDa).toBe('2050-12');
    expect(kq.daDatToiDa).toBe(false);

    // Giả định tăng lương => bình quân và lương hưu cao hơn
    const tang5 = uocTinhLuongHuu({ ...thamSo, tangLuongMoiNam: 5 });
    expect(tang5.dongTiep!.luongHuu!).toBeGreaterThan(dongTiep.luongHuu!);
  });

  it('uocTinhLuongHuu: lương hưu không thấp hơn mức tham chiếu, đã đủ tuổi => không đóng tiếp', () => {
    const kq = uocTinhLuongHuu({
      ngaySinh: '1961-01-10',
      gioiTinh: EGIOI_TINH.NU,
      dsQuaTrinh: [quaTrinh(1, '2005-01', '2019-12')],
      dsMucDong: [mucDong(1, 1, '2005-01', 500_000)],
      tangLuongMoiNam: 0,
      thangHienTai: THANG_HIEN_TAI,
    });
    expect(kq.dongTiep).toBeNull();
    expect(kq.dungDong).toMatchObject({ soThangDong: 180, duDieuKien: true, tyLe: 45 });
    expect(kq.dungDong.theoMucThamChieu).toBe(true);
    expect(kq.dungDong.luongHuu).toBe(LUONG_CO_SO[LUONG_CO_SO.length - 1].soTien);
  });
});
