import {
  ELOAI_MOC_SU_NGHIEP,
  ELOAI_MOC_TU_THEM,
  ENHOM_MOC_SU_NGHIEP,
} from '../src/features/Salary/services/Career.enum';
import type { IMocTuThem } from '../src/features/Salary/services/Career.type';
import { ELOAI_THU_NHAP_KHAC } from '../src/features/Salary/services/Income.enum';
import type { IThuNhapKhac } from '../src/features/Salary/services/Income.type';
import { EHINH_THUC_LAM_VIEC } from '../src/features/Salary/services/Salary.enum';
import type { IMucLuong, INoiLamViec } from '../src/features/Salary/services/Salary.type';
import {
  formatHeSo,
  taoTimelineSuNghiep,
  tomTatSuNghiep,
} from '../src/features/Salary/utils/career';

const viTri = (
  id: number,
  tenCongTy: string,
  chucDanh: string,
  batDau: string,
  ketThuc: string | null,
  hinhThuc: EHINH_THUC_LAM_VIEC | null = EHINH_THUC_LAM_VIEC.TOAN_THOI_GIAN
): INoiLamViec => ({
  id,
  tenCongTy,
  chucDanh,
  hinhThuc,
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

const thuong = (
  id: number,
  noiLamViecId: number | null,
  thang: string,
  soTien: number,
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

// Mới nhất trước như API: A (2020-07 – 2022-12, Dev → Senior), nghỉ 3 tháng, B (2023-04 – nay)
const DS_NOI_LAM_VIEC = [
  viTri(3, 'Công ty B', 'Tech Lead', '2023-04', null),
  viTri(2, 'Công ty A', 'Senior Dev', '2022-01', '2022-12'),
  viTri(1, 'Công ty A', 'Dev', '2020-07', '2021-12'),
];
const DS_LUONG = [
  luong(5, 3, '2025-01', 46_000_000),
  luong(4, 3, '2023-04', 40_000_000),
  luong(3, 2, '2022-01', 25_000_000),
  luong(2, 1, '2021-07', 20_000_000),
  luong(1, 1, '2020-07', 16_000_000),
];

describe('features/Salary/utils/career', () => {
  beforeAll(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-09T10:00:00'));
  });
  afterAll(() => {
    jest.useRealTimers();
  });

  it('taoTimelineSuNghiep: mốc công việc, lương, thâm niên theo thời gian mới nhất trước', () => {
    const dsMoc = taoTimelineSuNghiep({
      dsNoiLamViec: DS_NOI_LAM_VIEC,
      dsLuong: DS_LUONG,
      dsThuNhapKhac: [],
      dsMocTuThem: [],
    });
    expect(dsMoc.map((item) => [item.thang, item.loai, item.tieuDe, item.phanTram])).toEqual([
      ['2025-09', ELOAI_MOC_SU_NGHIEP.THAM_NIEN, 'Tròn 5 năm đi làm', null],
      ['2025-01', ELOAI_MOC_SU_NGHIEP.THAY_DOI_LUONG, 'Tăng lương', 15],
      ['2023-09', ELOAI_MOC_SU_NGHIEP.THAM_NIEN, 'Tròn 3 năm đi làm', null],
      ['2023-04', ELOAI_MOC_SU_NGHIEP.VAO_CONG_TY, 'Gia nhập Công ty B', 60],
      ['2023-01', ELOAI_MOC_SU_NGHIEP.KHOANG_NGHI, 'Nghỉ 3 tháng', null],
      ['2022-12', ELOAI_MOC_SU_NGHIEP.NGHI_VIEC, 'Rời Công ty A', null],
      ['2022-01', ELOAI_MOC_SU_NGHIEP.DOI_VI_TRI, 'Dev → Senior Dev', 25],
      ['2021-07', ELOAI_MOC_SU_NGHIEP.THAY_DOI_LUONG, 'Tăng lương', 25],
      ['2021-06', ELOAI_MOC_SU_NGHIEP.THAM_NIEN, 'Tròn 1 năm đi làm', null],
      ['2020-07', ELOAI_MOC_SU_NGHIEP.BAT_DAU, 'Công việc đầu tiên', null],
    ]);
    expect(dsMoc.find((item) => item.loai === ELOAI_MOC_SU_NGHIEP.NGHI_VIEC)?.moTa).toBe(
      'Sau 2 năm 6 tháng'
    );
    expect(dsMoc.find((item) => item.loai === ELOAI_MOC_SU_NGHIEP.DOI_VI_TRI)?.moTa).toBe(
      'Công ty A · sau 1 năm 6 tháng'
    );
    expect(dsMoc.find((item) => item.loai === ELOAI_MOC_SU_NGHIEP.KHOANG_NGHI)?.moTa).toBe(
      '01/2023 – 03/2023'
    );
    expect(dsMoc[1].dich).toEqual({ manHinh: 'mucLuong', noiLamViecId: 3, mucLuongId: 5 });
  });

  it('taoTimelineSuNghiep: đổi hình thức, quay lại công ty cũ', () => {
    const dsMoc = taoTimelineSuNghiep({
      dsNoiLamViec: [
        viTri(4, 'Công ty A', 'Dev', '2024-01', null),
        viTri(3, 'Công ty B', 'Dev', '2023-01', '2023-12'),
        viTri(2, 'Công ty A', 'Dev', '2022-01', '2022-12'),
        viTri(1, 'Công ty A', 'Dev', '2021-07', '2021-12', EHINH_THUC_LAM_VIEC.THUC_TAP),
      ],
      dsLuong: [],
      dsThuNhapKhac: [],
      dsMocTuThem: [],
    });
    const congViec = dsMoc.filter(
      (item) =>
        item.nhom === ENHOM_MOC_SU_NGHIEP.CONG_VIEC && item.loai !== ELOAI_MOC_SU_NGHIEP.NGHI_VIEC
    );
    expect(congViec.map((item) => item.tieuDe)).toEqual([
      'Quay lại Công ty A',
      'Gia nhập Công ty B',
      'Dev: Thực tập → Toàn thời gian',
      'Công việc đầu tiên',
    ]);
  });

  it('taoTimelineSuNghiep: thưởng từ 1 tháng lương, mốc tự thêm', () => {
    const mocTuThem: IMocTuThem = {
      id: 1,
      thang: '2024-05',
      tieuDe: 'AWS Solutions Architect',
      loai: ELOAI_MOC_TU_THEM.CHUNG_CHI,
      noiLamViecId: 3,
      moTa: null,
      taoLuc: '',
      capNhatLuc: '',
    };
    const dsMoc = taoTimelineSuNghiep({
      dsNoiLamViec: DS_NOI_LAM_VIEC,
      dsLuong: DS_LUONG,
      dsThuNhapKhac: [
        thuong(1, 3, '2024-01', 60_000_000, ELOAI_THU_NHAP_KHAC.LUONG_THANG_13),
        thuong(2, 3, '2024-06', 10_000_000), // < 1 tháng lương => bỏ
        thuong(3, null, '2024-07', 90_000_000), // ngoài công ty => bỏ
      ],
      dsMocTuThem: [mocTuThem],
    });
    const khac = dsMoc.filter((item) =>
      [ELOAI_MOC_SU_NGHIEP.THUONG, ELOAI_MOC_SU_NGHIEP.TU_THEM].includes(item.loai)
    );
    expect(khac).toEqual([
      expect.objectContaining({
        tieuDe: 'AWS Solutions Architect',
        moTa: 'Chứng chỉ · Công ty B',
        dich: { manHinh: 'mocTuThem', mocId: 1 },
      }),
      expect.objectContaining({
        tieuDe: 'Lương tháng 13',
        moTa: 'Công ty B · ≈ 1,5 tháng lương',
        soTien: 60_000_000,
      }),
    ]);
  });

  it('tomTatSuNghiep', () => {
    const dsMoc = taoTimelineSuNghiep({
      dsNoiLamViec: DS_NOI_LAM_VIEC,
      dsLuong: DS_LUONG,
      dsThuNhapKhac: [],
      dsMocTuThem: [],
    });
    expect(
      tomTatSuNghiep({ dsNoiLamViec: DS_NOI_LAM_VIEC, dsLuong: DS_LUONG, dsMoc })
    ).toMatchObject({
      tongSoThang: 30 + 44,
      soCongTy: 2,
      soLanDoiViTri: 1,
      soLanTangLuong: 4,
      luongDau: 16_000_000,
      luongHienTai: 46_000_000,
      tangTrungBinhNam: 26, // ×2,875 trong 4,5 năm
      lauNhat: { tenCongTy: 'Công ty B', soThang: 44 },
      trungBinhMoiCongTy: 37,
      dsDoan: [
        { tenCongTy: 'Công ty A', dau: 2020 * 12 + 6, cuoi: 2022 * 12 + 11, dangLam: false },
        { tenCongTy: 'Công ty B', dau: 2023 * 12 + 3, cuoi: 2026 * 12 + 11, dangLam: true },
      ],
    });
    expect(formatHeSo(2.875)).toBe('×2,9');
  });
});
