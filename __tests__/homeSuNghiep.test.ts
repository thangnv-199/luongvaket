import {
  ELOAI_MOC_SU_NGHIEP,
  ENHOM_MOC_SU_NGHIEP,
} from '../src/features/Salary/services/Career.enum';
import type { IMocSuNghiep } from '../src/features/Salary/services/Career.type';
import type { INoiLamViec } from '../src/features/Salary/services/Salary.type';
import { formatConThang, mocGanDay, phanTichSuNghiep } from '../src/features/Home/utils/suNghiep';

const viTri = (
  id: number,
  tenCongTy: string,
  chucDanh: string,
  batDau: string,
  ketThuc: string | null
): INoiLamViec => ({
  id,
  tenCongTy,
  chucDanh,
  hinhThuc: null,
  diaDiem: null,
  vungLuong: null,
  batDau,
  ketThuc,
  moTa: null,
  ghiChu: null,
  taoLuc: '',
  capNhatLuc: '',
});

const moc = (key: string, thang: string, loai = ELOAI_MOC_SU_NGHIEP.TU_THEM): IMocSuNghiep => ({
  key,
  loai,
  nhom: ENHOM_MOC_SU_NGHIEP.TU_THEM,
  thang,
  tieuDe: key,
  moTa: null,
  phanTram: null,
  soTien: null,
  loaiTuThem: null,
  dich: null,
});

describe('sự nghiệp ở Trang chủ', () => {
  beforeAll(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-12T10:00:00'));
  });
  afterAll(() => {
    jest.useRealTimers();
  });

  it('vị trí đang làm, thâm niên + kỷ niệm công ty sắp tới', () => {
    // A: 01/2022 – 12/2023 (24 tháng), B: 03/2024 – nay (hết 11/2026: 33 tháng)
    const kq = phanTichSuNghiep([
      viTri(3, 'B', 'Senior', '2025-06', null),
      viTri(2, 'B', 'Dev', '2024-03', '2025-05'),
      viTri(1, 'A', 'Junior', '2022-01', '2023-12'),
    ]);
    expect(kq.dangLam).toBe(true);
    expect(kq.viTri?.chucDanh).toBe('Senior');
    expect(kq.congTy?.tenCongTy).toBe('B');
    expect(kq.tongSoThang).toBe(57);
    // Kể cả tháng 12 => 58 tháng, tròn 5 năm (60) còn 2 tháng = 02/2027
    // Ở B: 15 + 18 = 33 tháng, kể cả tháng 12 = 34 => tròn 3 năm (36) cũng 02/2027
    expect(kq.dsMocSapToi).toEqual([
      {
        loai: 'tham_nien',
        tieuDe: 'Tròn 5 năm đi làm',
        thang: '2027-02',
        conThang: 2,
        tienDo: 58 / 60,
      },
      {
        loai: 'ky_niem_cong_ty',
        tieuDe: 'Tròn 3 năm ở B',
        thang: '2027-02',
        conThang: 2,
        tienDo: 10 / 12,
      },
    ]);
    expect(kq.dsKyNiem).toEqual([]);
  });

  it('tháng này tròn mốc thâm niên + tròn năm ở công ty', () => {
    // A 24 tháng + B 01/2024 – nay (35 tháng trọn): kể cả tháng 12 => 60 = 5 năm, ở B 36 = 3 năm
    const kq = phanTichSuNghiep([
      viTri(2, 'B', 'Dev', '2024-01', null),
      viTri(1, 'A', 'Junior', '2020-01', '2021-12'),
    ]);
    expect(kq.dsKyNiem).toEqual([
      'Tháng này bạn tròn 5 năm đi làm',
      'Tháng này bạn tròn 3 năm làm ở B',
    ]);
  });

  it('chỉ làm 1 nơi: tròn năm trùng thâm niên => chỉ giữ thâm niên', () => {
    // 01/2024 – nay: kể cả tháng 12 = 36 tháng
    const kq = phanTichSuNghiep([viTri(1, 'A', 'Dev', '2024-01', null)]);
    expect(kq.dsKyNiem).toEqual(['Tháng này bạn tròn 3 năm đi làm']);
    // Mốc tiếp: tròn 4 năm ở A (12 tháng) trước thâm niên 5 năm (24 tháng)
    expect(kq.dsMocSapToi.map((item) => item.tieuDe)).toEqual([
      'Tròn 4 năm ở A',
      'Tròn 5 năm đi làm',
    ]);
    // 06/2024 – nay: 31 tháng => tròn 3 năm sau 5 tháng, chỉ 1 mốc
    expect(
      phanTichSuNghiep([viTri(1, 'A', 'Dev', '2024-06', null)]).dsMocSapToi.map(
        (item) => item.tieuDe
      )
    ).toEqual(['Tròn 3 năm đi làm']);
  });

  it('đã nghỉ hết => không có mốc sắp tới', () => {
    const kq = phanTichSuNghiep([viTri(1, 'A', 'Dev', '2020-01', '2025-12')]);
    expect(kq.dangLam).toBe(false);
    expect(kq.viTri?.chucDanh).toBe('Dev');
    expect(kq.dsMocSapToi).toEqual([]);
    expect(kq.dsKyNiem).toEqual([]);
  });

  it('chưa có nơi làm việc', () => {
    const kq = phanTichSuNghiep([]);
    expect(kq.viTri).toBeNull();
    expect(kq.congTy).toBeNull();
  });

  it('mốc gần đây: bỏ tương lai + khoảng nghỉ, tối đa 2', () => {
    const ds = [
      moc('tuong_lai', '2027-01'),
      moc('a', '2026-12'),
      moc('nghi', '2026-06', ELOAI_MOC_SU_NGHIEP.KHOANG_NGHI),
      moc('b', '2026-05'),
      moc('c', '2025-01'),
    ];
    expect(mocGanDay(ds).map((item) => item.key)).toEqual(['a', 'b']);
  });

  it('còn bao lâu', () => {
    expect(formatConThang(1)).toBe('Tháng sau');
    expect(formatConThang(5)).toBe('Còn 5 tháng');
    expect(formatConThang(12)).toBe('Còn 1 năm');
    expect(formatConThang(14)).toBe('Còn 1 năm 2 tháng');
  });
});
