import { EGIOI_TINH } from '../src/features/Account/services/Account.enum';
import {
  ELOAI_VAN_DE_BHXH,
  EMUC_DO_VAN_DE,
} from '../src/features/Work/services/InsuranceCheck.enum';
import { EVUNG_LUONG } from '../src/features/Work/services/SocialInsurance.enum';
import type {
  IMucDongBhxh,
  IQuaTrinhDongBhxh,
  IThongTinBhxh,
} from '../src/features/Work/services/SocialInsurance.type';
import { EHINH_THUC_LAM_VIEC } from '../src/features/Work/services/Work.enum';
import type { IMucLuong, INoiLamViec } from '../src/features/Work/services/Work.type';
import { chiSoThang } from '../src/features/Work/utils';
import { kiemTraQuyenLoiBhxh } from '../src/features/Work/utils/insuranceCheck';

const THANG_HIEN_TAI = chiSoThang('2026-12');

const viTri = (
  id: number,
  tenCongTy: string,
  batDau: string,
  ketThuc: string | null,
  hinhThuc: EHINH_THUC_LAM_VIEC | null = null,
  vungLuong: EVUNG_LUONG | null = null
): INoiLamViec => ({
  id,
  tenCongTy,
  chucDanh: 'Dev',
  hinhThuc,
  diaDiem: null,
  vungLuong,
  batDau,
  ketThuc,
  moTa: null,
  ghiChu: null,
  taoLuc: '',
  capNhatLuc: '',
});

const quaTrinh = (
  id: number,
  donVi: string,
  batDau: string,
  ketThuc: string | null,
  noiLamViecId: number | null = null
): IQuaTrinhDongBhxh => ({
  id,
  noiLamViecId,
  donVi,
  batDau,
  ketThuc,
  ghiChu: null,
  taoLuc: '',
  capNhatLuc: '',
});

const mucDong = (quaTrinhDongId: number, tuThang: string, soTien: number): IMucDongBhxh => ({
  id: quaTrinhDongId * 100 + Number(tuThang.slice(5)),
  quaTrinhDongId,
  tuThang,
  soTien,
  ghiChu: null,
  taoLuc: '',
});

const mucLuong = (noiLamViecId: number, tuThang: string, soTien: number): IMucLuong => ({
  id: noiLamViecId * 100 + Number(tuThang.slice(5)),
  noiLamViecId,
  tuThang,
  soTien,
  ghiChu: null,
  taoLuc: '',
});

const THONG_TIN: IThongTinBhxh = {
  maSoBhxh: '0123456789',
  noiKcbBanDau: null,
  hanTheBhyt: null,
  ghiChu: null,
  capNhatLuc: '',
};

const kiemTra = (thamSo: Partial<Parameters<typeof kiemTraQuyenLoiBhxh>[0]>) =>
  kiemTraQuyenLoiBhxh({
    dsNoiLamViec: [],
    dsLuong: [],
    dsQuaTrinh: [],
    dsMucDong: [],
    thongTinBhxh: THONG_TIN,
    vungChung: EVUNG_LUONG.I,
    soNguoiPhuThuoc: 0,
    ngaySinh: null,
    gioiTinh: null,
    thangHienTai: THANG_HIEN_TAI,
    ...thamSo,
  });

describe('features/Work/utils/insuranceCheck', () => {
  beforeAll(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-09T10:00:00'));
  });
  afterAll(() => {
    jest.useRealTimers();
  });

  it('thiếu nơi làm việc hoặc quá trình đóng => chưa đủ dữ liệu', () => {
    expect(kiemTra({ dsNoiLamViec: [viTri(1, 'A', '2024-01', null)] })).toEqual({
      duDuLieu: false,
      dsVanDe: [],
      luongHuu: null,
    });
  });

  it('đóng đủ, đúng mức => không có vấn đề', () => {
    const ketQua = kiemTra({
      dsNoiLamViec: [viTri(1, 'A', '2024-01', null)],
      dsLuong: [mucLuong(1, '2024-01', 8_000_000)],
      dsQuaTrinh: [quaTrinh(1, 'A', '2024-01', null, 1)],
      dsMucDong: [mucDong(1, '2024-01', 9_000_000)],
    });
    expect(ketQua.duDuLieu).toBe(true);
    expect(ketQua.dsVanDe).toEqual([]);
    expect(ketQua.luongHuu).toBeNull();
  });

  it('khoảng không đóng: thử việc đầu công ty, giữa chừng, gần đây', () => {
    const ketQua = kiemTra({
      dsNoiLamViec: [viTri(1, 'Công ty A', '2024-01', null)],
      dsQuaTrinh: [
        quaTrinh(1, 'Công ty A', '2024-03', '2025-02', 1),
        quaTrinh(2, 'Công ty A', '2025-06', '2026-09', 1),
      ],
      dsMucDong: [mucDong(1, '2024-03', 9_000_000), mucDong(2, '2025-06', 9_000_000)],
    });
    expect(
      ketQua.dsVanDe.map((item) => [item.loai, item.mucDo, 'tu' in item ? item.tu : null])
    ).toEqual([
      [ELOAI_VAN_DE_BHXH.KHONG_DONG, EMUC_DO_VAN_DE.CAN_XU_LY, '2025-03'],
      [ELOAI_VAN_DE_BHXH.KHONG_DONG, EMUC_DO_VAN_DE.NEN_KIEM_TRA, '2026-10'],
      [ELOAI_VAN_DE_BHXH.THU_VIEC, EMUC_DO_VAN_DE.NEN_KIEM_TRA, '2024-01'],
    ]);
    expect(ketQua.dsVanDe[0]).toMatchObject({ den: '2025-05', soThang: 3, noiLamViecId: 1 });
    expect(ketQua.dsVanDe[1]).toMatchObject({ den: '2026-11', soThang: 2, ganDay: true });
  });

  it('bỏ qua freelance / thực tập', () => {
    const ketQua = kiemTra({
      dsNoiLamViec: [
        viTri(2, 'B', '2025-01', null),
        viTri(1, 'Freelance', '2023-01', '2024-12', EHINH_THUC_LAM_VIEC.FREELANCE),
      ],
      dsQuaTrinh: [quaTrinh(1, 'B', '2025-01', null, 2)],
      dsMucDong: [mucDong(1, '2025-01', 9_000_000)],
    });
    expect(ketQua.dsVanDe).toEqual([]);
  });

  it('mức đóng dưới lương tối thiểu vùng của nơi làm việc', () => {
    const ketQua = kiemTra({
      dsNoiLamViec: [viTri(1, 'A', '2025-01', null, null, EVUNG_LUONG.II)],
      dsQuaTrinh: [quaTrinh(1, 'A', '2025-01', null, 1)],
      // Vùng II: 4,41tr (từ 07/2024), 4,73tr (từ 01/2026)
      dsMucDong: [mucDong(1, '2025-01', 4_500_000)],
    });
    expect(ketQua.dsVanDe).toEqual([
      expect.objectContaining({
        loai: ELOAI_VAN_DE_BHXH.DUOI_TOI_THIEU,
        mucDo: EMUC_DO_VAN_DE.CAN_XU_LY,
        tu: '2026-01',
        den: '2026-11',
        soThang: 11,
        mucDong: 4_500_000,
        mucToiThieu: 4_730_000,
        vung: EVUNG_LUONG.II,
      }),
    ]);
  });

  it('đã nghỉ nhưng quá trình đóng vẫn kéo dài => chưa báo giảm (khớp theo tên đơn vị)', () => {
    const ketQua = kiemTra({
      dsNoiLamViec: [viTri(1, 'Công ty A', '2024-01', '2026-03')],
      dsQuaTrinh: [quaTrinh(1, 'CÔNG TY  A', '2024-01', null)],
      dsMucDong: [mucDong(1, '2024-01', 9_000_000)],
    });
    expect(ketQua.dsVanDe).toEqual([
      expect.objectContaining({
        loai: ELOAI_VAN_DE_BHXH.CHUA_BAO_GIAM,
        quaTrinhDongId: 1,
        thangNghi: '2026-03',
        ketThucDong: null,
      }),
    ]);
  });

  it('đóng thấp so với lương thực nhận + ảnh hưởng lương hưu', () => {
    const ketQua = kiemTra({
      dsNoiLamViec: [viTri(1, 'A', '2016-01', null)],
      dsLuong: [mucLuong(1, '2016-01', 30_000_000)],
      dsQuaTrinh: [quaTrinh(1, 'A', '2016-01', null, 1)],
      dsMucDong: [mucDong(1, '2016-01', 6_000_000)],
      ngaySinh: '1992-05-10',
      gioiTinh: EGIOI_TINH.NAM,
    });
    const dongThap = ketQua.dsVanDe.find((item) => item.loai === ELOAI_VAN_DE_BHXH.DONG_THAP);
    expect(dongThap).toMatchObject({
      mucDo: EMUC_DO_VAN_DE.NEN_KIEM_TRA,
      tu: '2016-01',
      den: '2026-11',
    });
    if (dongThap?.loai !== ELOAI_VAN_DE_BHXH.DONG_THAP) throw new Error();
    expect(dongThap.grossUocTinh).toBeGreaterThan(30_000_000);
    expect(dongThap.tyLe).toBeLessThan(30);
    expect(dongThap.chenhLechMoiThang).toBeGreaterThan(0);
    expect(ketQua.luongHuu).not.toBeNull();
    expect(ketQua.luongHuu!.neuDongDu).toBeGreaterThan(ketQua.luongHuu!.hienTai);
  });

  it('mức đóng >= 70% gross thì không cảnh báo', () => {
    const ketQua = kiemTra({
      dsNoiLamViec: [viTri(1, 'A', '2025-01', null)],
      dsLuong: [mucLuong(1, '2025-01', 20_000_000)],
      dsQuaTrinh: [quaTrinh(1, 'A', '2025-01', null, 1)],
      dsMucDong: [mucDong(1, '2025-01', 17_000_000)],
    });
    expect(ketQua.dsVanDe).toEqual([]);
  });

  it('thông tin: thiếu mức đóng, chưa có mã số, thẻ BHYT hết hạn', () => {
    const ketQua = kiemTra({
      dsNoiLamViec: [viTri(1, 'A', '2026-01', null)],
      dsQuaTrinh: [quaTrinh(1, 'A', '2026-01', null, 1)],
      dsMucDong: [mucDong(1, '2026-05', 9_000_000)],
      thongTinBhxh: { ...THONG_TIN, maSoBhxh: null, hanTheBhyt: '2026-11-30' },
    });
    expect(ketQua.dsVanDe.map((item) => [item.loai, item.mucDo])).toEqual([
      [ELOAI_VAN_DE_BHXH.THE_BHYT, EMUC_DO_VAN_DE.NEN_KIEM_TRA],
      [ELOAI_VAN_DE_BHXH.THIEU_MUC_DONG, EMUC_DO_VAN_DE.THONG_TIN],
      [ELOAI_VAN_DE_BHXH.CHUA_CO_MA_SO, EMUC_DO_VAN_DE.THONG_TIN],
    ]);
    expect(ketQua.dsVanDe[1]).toMatchObject({ soThang: 4 });
  });
});
