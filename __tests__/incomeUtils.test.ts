import { ELOAI_THU_NHAP_KHAC } from '../src/features/Salary/services/Income.enum';
import type { IThuNhapKhac } from '../src/features/Salary/services/Income.type';
import type { IMucLuong, INoiLamViec } from '../src/features/Salary/services/Salary.type';
import { chiSoThang } from '../src/features/Salary/utils';
import {
  chiSoSangThangIso,
  dsLanTangLuong,
  formatTienRutGon,
  thongKeThuNhap,
  tinhDuLieuThuNhap,
  TEN_KHONG_GAN_CONG_TY,
} from '../src/features/Salary/utils/income';

const TR = 1_000_000;
const THANG_HIEN_TAI = chiSoThang('2026-03');

const viTri = (
  id: number,
  tenCongTy: string,
  batDau: string,
  ketThuc: string | null
): INoiLamViec => ({
  id,
  tenCongTy,
  chucDanh: 'Dev',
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

const luong = (id: number, noiLamViecId: number, tuThang: string, soTien: number): IMucLuong => ({
  id,
  noiLamViecId,
  tuThang,
  soTien,
  ghiChu: null,
  taoLuc: '',
});

const khac = (
  id: number,
  thang: string,
  soTien: number,
  noiLamViecId: number | null,
  loai = ELOAI_THU_NHAP_KHAC.THUONG
): IThuNhapKhac => ({
  id,
  thang,
  soTien,
  loai,
  noiLamViecId,
  ghiChu: null,
  taoLuc: '',
  capNhatLuc: '',
});

// ABC: 07/2024 – 06/2025 (20tr, từ 01/2025 25tr), thăng chức 07/2025 – nay (30tr)
// XYZ: làm thêm song song 10/2025 – 12/2025, chưa nhập lương
const dsViTri = [
  viTri(2, 'ABC', '2025-07', null),
  viTri(3, 'XYZ', '2025-10', '2025-12'),
  viTri(1, 'abc ', '2024-07', '2025-06'),
];
const dsLuong = [
  luong(3, 2, '2025-07', 30 * TR),
  luong(2, 1, '2025-01', 25 * TR),
  luong(1, 1, '2024-07', 20 * TR),
];
const dsKhac = [
  khac(2, '2026-02', 10 * TR, null),
  khac(1, '2025-01', 20 * TR, 1, ELOAI_THU_NHAP_KHAC.LUONG_THANG_13),
];

const duLieu = tinhDuLieuThuNhap(dsViTri, dsLuong, dsKhac, THANG_HIEN_TAI);

describe('features/Salary/utils/income', () => {
  it('chiSoSangThangIso, formatTienRutGon', () => {
    expect(chiSoSangThangIso(chiSoThang('2025-01'))).toBe('2025-01');
    expect(chiSoSangThangIso(chiSoThang('2025-12'))).toBe('2025-12');
    expect(formatTienRutGon(25_500_000)).toBe('25,5tr');
    expect(formatTienRutGon(30 * TR)).toBe('30tr');
    expect(formatTienRutGon(1_200_000_000)).toBe('1,2 tỷ');
    expect(formatTienRutGon(500_000)).toBe('500k');
  });

  it('tinhDuLieuThuNhap: lương theo mức gần nhất, cộng ngoài lương, ghi tháng thiếu lương', () => {
    expect(duLieu.theoThang.get(chiSoThang('2024-12'))).toEqual({ luong: 20 * TR, khac: 0 });
    expect(duLieu.theoThang.get(chiSoThang('2025-01'))).toEqual({ luong: 25 * TR, khac: 20 * TR });
    expect(duLieu.theoThang.get(chiSoThang('2026-03'))).toEqual({ luong: 30 * TR, khac: 0 });
    // Đang làm => tính tới tháng hiện tại, không hơn
    expect(duLieu.theoThang.has(chiSoThang('2026-04'))).toBe(false);
    expect(duLieu.thangThieuLuong.map(chiSoSangThangIso)).toEqual([
      '2025-10',
      '2025-11',
      '2025-12',
    ]);
    expect(duLieu.dsNam).toEqual([2026, 2025, 2024]);
  });

  it('thongKeThuNhap năm nay: so cùng kỳ năm trước, theo công ty', () => {
    const tk = thongKeThuNhap(duLieu, 2026, THANG_HIEN_TAI);
    expect(tk.tong).toBe(100 * TR);
    expect(tk.tongLuong).toBe(90 * TR);
    expect(tk.tongKhac).toBe(10 * TR);
    expect(tk.soThangCoThuNhap).toBe(3);
    expect(tk.binhQuanThang).toBe(33_333_333);
    // T1–T3/2025: 75tr lương + 20tr lương tháng 13 = 95tr
    expect(tk.soVoiNamTruoc).toBe(5);
    expect(tk.cot).toHaveLength(12);
    expect(tk.cot[1]).toEqual({
      nam: 2026,
      nhan: 'T2',
      tieuDe: 'Tháng 2/2026',
      luong: 30 * TR,
      khac: 10 * TR,
    });
    expect(tk.theoCongTy).toEqual([
      { tenCongTy: 'ABC', soTien: 90 * TR, phanTram: 90 },
      { tenCongTy: TEN_KHONG_GAN_CONG_TY, soTien: 10 * TR, phanTram: 10 },
    ]);
    expect(tk.tangLuong).toMatchObject({ soLanTang: 0, lonNhat: null, phanTramTang: 0 });
  });

  it('thongKeThuNhap năm cũ: so cả năm, tăng lương trong năm', () => {
    const tk = thongKeThuNhap(duLieu, 2025, THANG_HIEN_TAI);
    expect(tk.tong).toBe(350 * TR);
    expect(tk.soVoiNamTruoc).toBe(192); // 120tr => 350tr
    expect(tk.soThangThieuLuong).toBe(3);
    expect(tk.tangLuong.soLanTang).toBe(2);
    expect(tk.tangLuong.lonNhat).toMatchObject({ thang: '2025-01', phanTram: 25 });
    expect(tk.tangLuong.phanTramTang).toBe(20); // 25tr (T1) => 30tr (T12)
  });

  it('thongKeThuNhap toàn bộ: cột theo năm, tăng trung bình mỗi năm', () => {
    const tk = thongKeThuNhap(duLieu, null, THANG_HIEN_TAI);
    expect(tk.tong).toBe(570 * TR);
    expect(tk.soVoiNamTruoc).toBeNull();
    expect(tk.cot.map(({ nhan, luong: l, khac: k }) => [nhan, l / TR, k / TR])).toEqual([
      ['2024', 120, 0],
      ['2025', 330, 20],
      ['2026', 90, 10],
    ]);
    // 20tr (07/2024) => 30tr (03/2026), 20 tháng: 1,5^(12/20) ≈ 1,275
    expect(tk.tangLuong.phanTramTang).toBe(28);
    expect(tk.tangLuong.luongDau).toBe(20 * TR);
    expect(tk.tangLuong.luongCuoi).toBe(30 * TR);
  });

  it('dsLanTangLuong: tính trên mọi công ty, bỏ qua tháng nghỉ, giảm/giữ nguyên', () => {
    const ds = dsLanTangLuong(
      tinhDuLieuThuNhap(
        [viTri(1, 'A', '2020-01', '2020-12'), viTri(2, 'B', '2021-03', null)],
        [
          luong(1, 1, '2020-01', 10 * TR),
          luong(2, 1, '2020-06', 9 * TR), // giảm: không tính
          luong(3, 2, '2021-03', 20 * TR), // nghỉ 2 tháng rồi sang B: so với 9tr ở A
          luong(4, 2, '2022-01', 20 * TR), // giữ nguyên: không tính
          luong(5, 2, '2023-01', 22 * TR),
        ],
        [],
        THANG_HIEN_TAI
      )
    );
    expect(ds).toEqual([
      {
        tenCongTy: 'B',
        doiCongTy: true,
        thang: '2021-03',
        tu: 9 * TR,
        den: 20 * TR,
        phanTram: 122,
      },
      {
        tenCongTy: 'B',
        doiCongTy: false,
        thang: '2023-01',
        tu: 20 * TR,
        den: 22 * TR,
        phanTram: 10,
      },
    ]);
  });
});
