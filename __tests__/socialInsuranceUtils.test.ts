import moment from 'moment';
import { DATE_ISO_FORMAT } from '../src/constants';
import { EVUNG_LUONG } from '../src/features/Salary/services/SocialInsurance.enum';
import type {
  IMucDongBhxh,
  IQuaTrinhDongBhxh,
} from '../src/features/Salary/services/SocialInsurance.type';
import {
  formatMaSoBhxh,
  heSoTruotGiaTheoThang,
  lamTronNamDong,
  mucTranTroCap,
  soThangHuongTroCap,
  tinhTroCapThatNghiep,
  soThangDaNghi,
  tinhBhxhMotLan,
  goiYQuaTrinhDong,
  moTaTrangThaiTheBhyt,
  MOC_HUU_SO_THANG,
  nhomMucDongTheoQuaTrinh,
  mucTranTheoThang,
  phanTramMucDongSoVoiMucTruoc,
  tinhTienDaDong,
  tyLeDongTheoThang,
  timIdTrung,
  timKhoangTrong,
  tomTatBhxh,
  trangThaiTheBhyt,
} from '../src/features/Salary/utils/socialInsurance';
import { EHINH_THUC_LAM_VIEC } from '../src/features/Salary/services/Salary.enum';
import type { INoiLamViec } from '../src/features/Salary/services/Salary.type';

const giaiDoan = (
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

const viTri = (
  id: number,
  tenCongTy: string,
  batDau: string,
  ketThuc: string | null,
  hinhThuc: EHINH_THUC_LAM_VIEC | null = null
): INoiLamViec => ({
  id,
  tenCongTy,
  chucDanh: 'Dev',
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

describe('features/Salary/utils/socialInsurance', () => {
  beforeAll(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-09T10:00:00'));
  });
  afterAll(() => {
    jest.useRealTimers();
  });

  it('timKhoangTrong: khoảng giữa các giai đoạn, mới nhất trước', () => {
    expect(
      timKhoangTrong([
        { batDau: '2018-01', ketThuc: '2019-12' },
        { batDau: '2020-04', ketThuc: '2022-06' },
        { batDau: '2022-07', ketThuc: null },
      ])
    ).toEqual([{ batDau: '2020-01', ketThuc: '2020-03', soThang: 3 }]);

    // Giai đoạn nằm trong giai đoạn khác không tạo khoảng trống
    expect(
      timKhoangTrong([
        { batDau: '2018-01', ketThuc: '2022-12' },
        { batDau: '2019-01', ketThuc: '2019-06' },
        { batDau: '2023-03', ketThuc: '2023-05' },
      ])
    ).toEqual([{ batDau: '2023-01', ketThuc: '2023-02', soThang: 2 }]);

    // Mới bắt đầu tháng này (chưa đủ 1 tháng) vẫn tính khoảng trống đúng
    expect(
      timKhoangTrong([
        { batDau: '2026-01', ketThuc: '2026-09' },
        { batDau: '2026-12', ketThuc: null },
      ])
    ).toEqual([{ batDau: '2026-10', ketThuc: '2026-11', soThang: 2 }]);
  });

  it('timIdTrung: các giai đoạn chồng thời gian', () => {
    expect(
      timIdTrung([
        giaiDoan(1, 'A', '2020-01', '2021-06'),
        giaiDoan(2, 'B', '2021-06', '2022-01'),
        giaiDoan(3, 'C', '2022-02', null),
      ])
    ).toEqual(new Set([1, 2]));
  });

  it('tomTatBhxh: tổng không tính trùng, % mốc hưu tối đa 100', () => {
    const tomTat = tomTatBhxh([
      giaiDoan(1, 'A', '2020-01', '2020-12'),
      giaiDoan(2, 'B', '2020-07', '2021-12'),
    ]);
    expect(tomTat.tongSoThang).toBe(24);
    expect(tomTat.phanTramMocHuu).toBe(Math.floor((24 / MOC_HUU_SO_THANG) * 100));
    expect(tomTat.soThangConThieu).toBe(MOC_HUU_SO_THANG - 24);
    expect(tomTat.dangDong).toBe(false);
    expect(tomTat.idTrung).toEqual(new Set([1, 2]));

    const du = tomTatBhxh([giaiDoan(1, 'A', '2000-01', null)]);
    expect(du.phanTramMocHuu).toBe(100);
    expect(du.soThangConThieu).toBe(0);
    expect(du.dangDong).toBe(true);
  });

  it('goiYQuaTrinhDong: gộp vị trí cùng công ty, bỏ freelance/thực tập và công ty đã có', () => {
    const dsNoiLamViec = [
      viTri(5, 'Công ty D', '2025-01', null),
      viTri(4, 'Công ty C', '2023-01', '2024-12'),
      viTri(3, 'Công ty C', '2022-01', '2022-12'),
      viTri(2, 'Freelance X', '2021-01', '2021-12', EHINH_THUC_LAM_VIEC.FREELANCE),
      viTri(1, 'công ty  b', '2019-01', '2020-12'),
    ];

    expect(goiYQuaTrinhDong(dsNoiLamViec, [])).toEqual([
      { noiLamViecId: 5, donVi: 'Công ty D', batDau: '2025-01', ketThuc: null },
      { noiLamViecId: 4, donVi: 'Công ty C', batDau: '2022-01', ketThuc: '2024-12' },
      { noiLamViecId: 1, donVi: 'công ty  b', batDau: '2019-01', ketThuc: '2020-12' },
    ]);

    expect(
      goiYQuaTrinhDong(dsNoiLamViec, [
        // Liên kết tới vị trí cũ của công ty C
        giaiDoan(1, 'Tên khác', '2022-03', '2024-12', 3),
        // Nhập tay cùng tên (khác hoa thường/khoảng trắng), chồng thời gian
        giaiDoan(2, 'Công ty B', '2019-03', '2020-12'),
      ])
    ).toEqual([{ noiLamViecId: 5, donVi: 'Công ty D', batDau: '2025-01', ketThuc: null }]);
  });

  it('formatMaSoBhxh che trừ 4 số cuối', () => {
    expect(formatMaSoBhxh('0123456789', false)).toBe('******6789');
    expect(formatMaSoBhxh('0123456789', true)).toBe('0123456789');
  });

  it('trangThaiTheBhyt', () => {
    const homNay = moment('2026-12-09', DATE_ISO_FORMAT);
    expect(trangThaiTheBhyt(null, homNay)).toBeNull();
    expect(trangThaiTheBhyt('2027-06-30', homNay)).toBeNull();
    expect(trangThaiTheBhyt('2026-12-31', homNay)).toEqual({ hetHan: false, soNgayCon: 22 });
    expect(trangThaiTheBhyt('2026-12-01', homNay)).toEqual({ hetHan: true, soNgayCon: -8 });
    expect(moTaTrangThaiTheBhyt({ hetHan: false, soNgayCon: 22 })).toBe('Còn 22 ngày');
    expect(moTaTrangThaiTheBhyt({ hetHan: false, soNgayCon: 0 })).toBe('Hết hạn hôm nay');
  });

  it('nhomMucDongTheoQuaTrinh + phanTramMucDongSoVoiMucTruoc', () => {
    const mucDong = (id: number, quaTrinhDongId: number, tuThang: string, soTien: number) =>
      ({ id, quaTrinhDongId, tuThang, soTien, ghiChu: null, taoLuc: '' } as IMucDongBhxh);
    const ds = [
      mucDong(3, 1, '2024-01', 12_000_000),
      mucDong(4, 2, '2023-06', 8_000_000),
      mucDong(2, 1, '2023-01', 10_000_000),
      mucDong(1, 1, '2022-01', 10_000_000),
    ];
    const theoQuaTrinh = nhomMucDongTheoQuaTrinh(ds);
    expect(theoQuaTrinh.get(1)?.map((item) => item.id)).toEqual([3, 2, 1]);
    expect(theoQuaTrinh.get(2)?.map((item) => item.id)).toEqual([4]);
    expect(phanTramMucDongSoVoiMucTruoc(theoQuaTrinh.get(1)!)).toEqual(
      new Map([
        [3, 20],
        [2, 0],
      ])
    );
  });

  describe('tinhTienDaDong', () => {
    const mucDong = (id: number, quaTrinhDongId: number, tuThang: string, soTien: number) =>
      ({ id, quaTrinhDongId, tuThang, soTien, ghiChu: null, taoLuc: '' } as IMucDongBhxh);

    it('tra tỷ lệ + mức trần theo tháng', () => {
      expect(tyLeDongTheoThang('2000-01').nguoiLaoDong.bhxh).toBe(5); // trước mốc => mốc đầu
      expect(tyLeDongTheoThang('2017-05').congTy.bhxh).toBe(18);
      expect(tyLeDongTheoThang('2017-06').congTy.bhxh).toBe(17.5);
      expect(mucTranTheoThang('2004-09')).toBe(Infinity);
      expect(mucTranTheoThang('2024-06')).toBe(36_000_000);
      expect(mucTranTheoThang('2024-07')).toBe(46_800_000);
    });

    it('10,5% người lao động + 21,5% công ty, đổi mức giữa giai đoạn', () => {
      const ketQua = tinhTienDaDong(
        [giaiDoan(1, 'A', '2023-01', '2023-12')],
        [mucDong(1, 1, '2023-01', 10_000_000), mucDong(2, 1, '2023-07', 20_000_000)]
      );
      // 6 tháng × 10tr + 6 tháng × 20tr = 180tr lương tính đóng
      expect(ketQua.soThangDaTinh).toBe(12);
      expect(ketQua.nguoiLaoDong.bhxh).toBeCloseTo(180_000_000 * 0.08);
      expect(ketQua.nguoiLaoDong.tong).toBeCloseTo(180_000_000 * 0.105);
      expect(ketQua.congTy.tong).toBeCloseTo(180_000_000 * 0.215);
      expect(ketQua.tong).toBeCloseTo(180_000_000 * 0.32);
      expect(ketQua.theoQuaTrinh.get(1)?.nguoiLaoDong).toBeCloseTo(180_000_000 * 0.105);
    });

    it('áp trần 20 × lương cơ sở, bỏ tháng chưa có mức đóng, đang đóng tính tới tháng trước', () => {
      const ketQua = tinhTienDaDong(
        [giaiDoan(1, 'A', '2026-05', null)], // hôm nay 12/2026 => 05–11/2026 = 7 tháng
        [mucDong(1, 1, '2026-07', 100_000_000)]
      );
      // 05, 06/2026 chưa có mức; 07–11/2026: trần 20 × 2.530.000 = 50.600.000
      expect(ketQua.soThangThieuMucDong).toBe(2);
      expect(ketQua.soThangDaTinh).toBe(5);
      expect(ketQua.nguoiLaoDong.tong).toBeCloseTo(5 * 50_600_000 * 0.105);
    });
  });

  describe('tinhBhxhMotLan', () => {
    const mucDong = (id: number, quaTrinhDongId: number, tuThang: string, soTien: number) =>
      ({ id, quaTrinhDongId, tuThang, soTien, ghiChu: null, taoLuc: '' } as IMucDongBhxh);

    it('hệ số trượt giá + làm tròn năm', () => {
      expect(heSoTruotGiaTheoThang('1990-05')).toBe(5.81);
      expect(heSoTruotGiaTheoThang('2013-12')).toBe(1.42);
      expect(heSoTruotGiaTheoThang('2030-01')).toBe(1);
      expect(lamTronNamDong(24)).toBe(2);
      expect(lamTronNamDong(27)).toBe(2.5);
      expect(lamTronNamDong(31)).toBe(3);
    });

    it('soThangDaNghi: tính tới tháng trước, đang đóng => null', () => {
      // hôm nay 12/2026, đóng tới 11/2025 => 12/2025–11/2026 = 12 tháng
      expect(soThangDaNghi([{ batDau: '2020-01', ketThuc: '2025-11' }])).toBe(12);
      expect(soThangDaNghi([{ batDau: '2020-01', ketThuc: '2026-11' }])).toBe(0);
      expect(soThangDaNghi([{ batDau: '2020-01', ketThuc: null }])).toBeNull();
    });

    it('chưa có mức đóng => null', () => {
      expect(tinhBhxhMotLan([giaiDoan(1, 'A', '2024-01', '2024-12')], [])).toBeNull();
    });

    it('1,5 tháng/năm trước 2014, 2 tháng/năm từ 2014, tháng lẻ trước 2014 chuyển sang sau', () => {
      // 03/2012–12/2013 = 22 tháng (1 năm + 10 tháng lẻ), 01/2014–12/2014 = 12 tháng
      const kq = tinhBhxhMotLan(
        [giaiDoan(1, 'A', '2012-03', '2014-12')],
        [mucDong(1, 1, '2012-03', 10_000_000)]
      )!;
      const tong = 10 * 10_000_000 * 1.51 + 12 * 10_000_000 * 1.42 + 12 * 10_000_000 * 1.36;
      expect(kq.soThangTruoc2014).toBe(22);
      expect(kq.soThangTu2014).toBe(12);
      expect(kq.mucBinhQuan).toBeCloseTo(tong / 34);
      expect(kq.soNamTinhTruoc2014).toBe(1);
      expect(kq.soNamTinhTu2014).toBe(2); // 12 + 10 tháng lẻ = 22 tháng => 1 năm 10 tháng => 2
      expect(kq.soTien).toBeCloseTo((tong / 34) * (1.5 * 1 + 2 * 2));
      expect(kq.coThoiGianTruocMoc).toBe(true);
      expect(kq.duoiSoNamToiDa).toBe(true);
    });

    it('chưa đủ 1 năm: 22% tổng lương, tối đa 2 tháng bình quân; tháng đóng 2 nơi tính 1 lần', () => {
      const kq = tinhBhxhMotLan(
        [giaiDoan(1, 'A', '2025-01', '2025-06'), giaiDoan(2, 'B', '2025-04', '2025-08')],
        [mucDong(1, 1, '2025-01', 10_000_000), mucDong(2, 2, '2025-04', 20_000_000)]
      )!;
      // 01–03: 10tr, 04–08: 20tr (lấy mức cao hơn) => 8 tháng, tổng 130tr
      expect(kq.duoi1Nam).toBe(true);
      expect(kq.soThangCoLuong).toBe(8);
      expect(kq.tongLuongDieuChinh).toBe(130_000_000);
      // 22% × 130tr = 28,6tr > 2 × 16,25tr = 32,5tr? không => không giới hạn
      expect(kq.biGioiHan).toBe(false);
      expect(kq.soTien).toBeCloseTo(28_600_000);
    });
  });

  describe('tinhTroCapThatNghiep', () => {
    const mucDong = (id: number, quaTrinhDongId: number, tuThang: string, soTien: number) =>
      ({ id, quaTrinhDongId, tuThang, soTien, ghiChu: null, taoLuc: '' } as IMucDongBhxh);

    it('số tháng hưởng + mức trần theo vùng', () => {
      expect(soThangHuongTroCap(11)).toBe(0);
      expect(soThangHuongTroCap(12)).toBe(3);
      expect(soThangHuongTroCap(47)).toBe(3);
      expect(soThangHuongTroCap(48)).toBe(4);
      expect(soThangHuongTroCap(200)).toBe(12);
      expect(mucTranTroCap('2026-03', EVUNG_LUONG.I)).toBe(26_550_000);
      expect(mucTranTroCap('2025-03', EVUNG_LUONG.IV)).toBe(17_250_000);
    });

    it('60% bình quân 6 tháng gần nhất, bỏ tháng trước 2009, tháng trong 24 tháng xét', () => {
      // 01/2008–12/2025: tháng BHTN từ 01/2009 = 204 tháng; 6 tháng cuối 07–12/2025 = 20tr
      const kq = tinhTroCapThatNghiep(
        [giaiDoan(1, 'A', '2008-01', '2025-12')],
        [mucDong(1, 1, '2008-01', 10_000_000), mucDong(2, 1, '2025-07', 20_000_000)],
        EVUNG_LUONG.I
      )!;
      expect(kq.soThangDongBhtn).toBe(204);
      expect(kq.soThangHuong).toBe(12);
      expect(kq.mucBinhQuan).toBe(20_000_000);
      expect(kq.mucHangThang).toBe(12_000_000);
      expect(kq.tongTien).toBe(144_000_000);
      expect(kq.thangCuoiDong).toBe('2025-12');
      expect(kq.soThangTrongKyXet).toBe(24);
      expect(kq.soThangDaNghi).toBe(11); // 01–11/2026
    });

    it('áp trần 5 × lương tối thiểu vùng', () => {
      const kq = tinhTroCapThatNghiep(
        [giaiDoan(1, 'A', '2024-01', null)],
        [mucDong(1, 1, '2024-01', 100_000_000)],
        EVUNG_LUONG.II
      )!;
      expect(kq.biGioiHanTran).toBe(true);
      expect(kq.mucHangThang).toBe(23_650_000);
      expect(kq.dangDong).toBe(true);
    });
  });
});
