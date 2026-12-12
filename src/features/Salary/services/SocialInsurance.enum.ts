/**
 * Hằng số theo luật, sửa ở đây khi luật thay đổi.
 * Luật BHXH 2024 (hiệu lực 01/07/2025): đóng tối thiểu 15 năm để hưởng lương hưu
 */
export const SO_NAM_DONG_TOI_THIEU_HUU = 15;

/**
 * Tuổi nghỉ hưu (tháng) theo Bộ luật Lao động 2019 + Nghị định 135/2020, điều kiện lao động bình
 * thường: tới 2020 nam 60, nữ 55; từ 2021 mỗi năm nam +3 tháng tới 62 tuổi (2028), nữ +4 tháng tới
 * 60 tuổi (2035). Tuổi áp dụng theo năm người lao động đủ tuổi
 */
export const TUOI_NGHI_HUU = {
  nam: { coSo: 60 * 12, tangMoiNam: 3, toiDa: 62 * 12 },
  nu: { coSo: 55 * 12, tangMoiNam: 4, toiDa: 60 * 12 },
  namBatDauTang: 2021,
};

/**
 * Tỷ lệ hưởng lương hưu (Luật BHXH 2024 Điều 66): đủ số năm mốc => tỷ lệ mốc, mỗi năm thêm +2%,
 * tối đa 75%. Nam đóng 15 tới dưới 20 năm: 15 năm = 40%, mỗi năm thêm +1%
 */
export const TY_LE_HUU = {
  nu: { soNamMoc: 15, tyLeMoc: 45 },
  nam: { soNamMoc: 20, tyLeMoc: 45 },
  namDuoi20Nam: { soNamMoc: 15, tyLeMoc: 40, moiNam: 1 },
  moiNam: 2,
  toiDa: 75,
};

/** Đóng vượt số năm đạt tỷ lệ tối đa: mỗi năm vượt được trợ cấp 1 lần 0,5 tháng bình quân (Điều 68) */
export const SO_THANG_TRO_CAP_MOI_NAM_VUOT = 0.5;

/** Các mức giả định tăng lương đóng mỗi năm (%) để chọn ở màn ước tính lương hưu */
export const DS_TANG_LUONG_GIA_DINH = [0, 3, 5, 7, 10];

/** Thẻ BHYT còn <= số ngày này thì nhắc sắp hết hạn */
export const SO_NGAY_NHAC_HET_HAN_BHYT = 30;

/** Tỷ lệ đóng (%) của 1 bên theo từng khoản */
export interface ITyLeDongBen {
  bhxh: number; // hưu trí-tử tuất + ốm đau-thai sản (+ TNLĐ-BNN với công ty)
  bhyt: number;
  bhtn: number;
}

/** Tỷ lệ đóng áp dụng từ tháng tuThang tới mốc sau */
export interface ITyLeDong {
  tuThang: string; // YYYY-MM
  nguoiLaoDong: ITyLeDongBen;
  congTy: ITyLeDongBen;
}

/**
 * Tỷ lệ đóng BHXH/BHYT/BHTN bắt buộc theo thời kỳ, tăng dần theo tuThang. Luật đổi => thêm dòng.
 * Nguồn: Luật BHXH 2006/2014/2024, NĐ 58/2020. Trước 2007 chưa có nguồn đối chiếu => dùng tỷ lệ
 * 2007. Từ 06/2017 phần công ty gồm 0,5% quỹ TNLĐ-BNN (trước đó đã nằm trong BHXH)
 */
export const TY_LE_DONG: ITyLeDong[] = [
  {
    tuThang: '1995-01',
    nguoiLaoDong: { bhxh: 5, bhyt: 1, bhtn: 0 },
    congTy: { bhxh: 15, bhyt: 2, bhtn: 0 },
  },
  {
    tuThang: '2009-01',
    nguoiLaoDong: { bhxh: 5, bhyt: 1, bhtn: 1 },
    congTy: { bhxh: 15, bhyt: 2, bhtn: 1 },
  },
  {
    tuThang: '2010-01',
    nguoiLaoDong: { bhxh: 6, bhyt: 1.5, bhtn: 1 },
    congTy: { bhxh: 16, bhyt: 3, bhtn: 1 },
  },
  {
    tuThang: '2012-01',
    nguoiLaoDong: { bhxh: 7, bhyt: 1.5, bhtn: 1 },
    congTy: { bhxh: 17, bhyt: 3, bhtn: 1 },
  },
  {
    tuThang: '2014-01',
    nguoiLaoDong: { bhxh: 8, bhyt: 1.5, bhtn: 1 },
    congTy: { bhxh: 18, bhyt: 3, bhtn: 1 },
  },
  {
    tuThang: '2017-06',
    nguoiLaoDong: { bhxh: 8, bhyt: 1.5, bhtn: 1 },
    congTy: { bhxh: 17.5, bhyt: 3, bhtn: 1 },
  },
];

/**
 * Lương cơ sở (VNĐ/tháng) theo thời kỳ, tăng dần theo tuThang. Từ 07/2025 Luật BHXH 2024 gọi là
 * "mức tham chiếu" (hiện bằng lương cơ sở). Trước 10/2004 không có dữ liệu => không áp trần
 */
export const LUONG_CO_SO: { tuThang: string; soTien: number }[] = [
  { tuThang: '2004-10', soTien: 290_000 },
  { tuThang: '2005-10', soTien: 350_000 },
  { tuThang: '2006-10', soTien: 450_000 },
  { tuThang: '2008-01', soTien: 540_000 },
  { tuThang: '2009-05', soTien: 650_000 },
  { tuThang: '2010-05', soTien: 730_000 },
  { tuThang: '2011-05', soTien: 830_000 },
  { tuThang: '2012-05', soTien: 1_050_000 },
  { tuThang: '2013-07', soTien: 1_150_000 },
  { tuThang: '2016-05', soTien: 1_210_000 },
  { tuThang: '2017-07', soTien: 1_300_000 },
  { tuThang: '2018-07', soTien: 1_390_000 },
  { tuThang: '2019-07', soTien: 1_490_000 },
  { tuThang: '2023-07', soTien: 1_800_000 },
  { tuThang: '2024-07', soTien: 2_340_000 },
  { tuThang: '2026-07', soTien: 2_530_000 },
];

/** Mức lương đóng BHXH, BHYT tối đa = hệ số này × lương cơ sở */
export const HE_SO_TRAN_LUONG_DONG = 20;

/* ------------------------------ BHXH một lần ------------------------------ */

/**
 * Hệ số điều chỉnh (trượt giá) tiền lương đã đóng BHXH theo năm đóng, áp dụng khi giải quyết hưởng
 * trong NAM_AP_DUNG_HE_SO. Nguồn: Công văn 340/BHXH-CSXH ngày 03/02/2026 (NĐ 158/2025/NĐ-CP).
 * Bảng đổi hằng năm => cập nhật cả bảng + năm áp dụng. Năm sau năm cuối bảng => 1
 */
export const NAM_AP_DUNG_HE_SO = 2026;
export const HE_SO_TRUOT_GIA_TRUOC_1995 = 5.81;
export const HE_SO_TRUOT_GIA: Record<number, number> = {
  1995: 4.91,
  1996: 4.65,
  1997: 4.5,
  1998: 4.18,
  1999: 4.01,
  2000: 4.07,
  2001: 4.09,
  2002: 3.94,
  2003: 3.81,
  2004: 3.54,
  2005: 3.27,
  2006: 3.05,
  2007: 2.81,
  2008: 2.29,
  2009: 2.14,
  2010: 1.96,
  2011: 1.65,
  2012: 1.51,
  2013: 1.42,
  2014: 1.36,
  2015: 1.36,
  2016: 1.32,
  2017: 1.28,
  2018: 1.23,
  2019: 1.2,
  2020: 1.16,
  2021: 1.14,
  2022: 1.11,
  2023: 1.07,
  2024: 1.03,
  2025: 1,
  2026: 1,
};

/** Luật BHXH 2024 Điều 70: mỗi năm đóng được bao nhiêu tháng mức bình quân tiền lương */
export const MOC_THANG_TINH_2_THANG = '2014-01'; // từ tháng này mỗi năm = 2 tháng
export const SO_THANG_LUONG_MOI_NAM_TRUOC_2014 = 1.5;
export const SO_THANG_LUONG_MOI_NAM_TU_2014 = 2;
/** Đóng chưa đủ 1 năm: hưởng % này × tổng tiền lương đã đóng, tối đa 2 tháng bình quân */
export const TY_LE_DUOI_1_NAM = 22;

/** Điều kiện rút vì nghỉ 12 tháng: có thời gian đóng trước tháng này + tổng chưa đủ 20 năm */
export const MOC_DIEU_KIEN_RUT_MOT_LAN = '2025-07';
export const SO_NAM_TOI_DA_RUT_MOT_LAN = 20;
export const SO_THANG_NGHI_DE_RUT = 12;

/* -------------------------- Trợ cấp thất nghiệp --------------------------- */

/** Vùng lương tối thiểu (I–IV) theo nơi làm việc */
export enum EVUNG_LUONG {
  I = 1,
  II = 2,
  III = 3,
  IV = 4,
}

export const DS_VUNG_LUONG = [EVUNG_LUONG.I, EVUNG_LUONG.II, EVUNG_LUONG.III, EVUNG_LUONG.IV];

export const VUNG_LUONG_LABEL: Record<EVUNG_LUONG, string> = {
  [EVUNG_LUONG.I]: 'Vùng I',
  [EVUNG_LUONG.II]: 'Vùng II',
  [EVUNG_LUONG.III]: 'Vùng III',
  [EVUNG_LUONG.IV]: 'Vùng IV',
};

/**
 * Mô tả chung địa bàn từng vùng (hiển thị khi chọn vùng). Danh mục chính xác theo phụ lục Nghị
 * định lương tối thiểu vùng hiện hành (NĐ 293/2025/NĐ-CP)
 */
export const VUNG_LUONG_MO_TA: Record<EVUNG_LUONG, string> = {
  [EVUNG_LUONG.I]:
    'Các phường nội thành Hà Nội, TP.HCM và một số địa bàn đô thị, khu công nghiệp lớn lân cận.',
  [EVUNG_LUONG.II]:
    'Các địa bàn ngoại thành của Hà Nội, TP.HCM và nội thành các thành phố lớn khác.',
  [EVUNG_LUONG.III]: 'Các thị xã, thị trấn và địa bàn đô thị nhỏ của các tỉnh.',
  [EVUNG_LUONG.IV]: 'Các địa bàn nông thôn, miền núi còn lại.',
};

/**
 * Lương tối thiểu tháng theo vùng (VNĐ), tăng dần theo tuThang. Dùng tính trần trợ cấp thất
 * nghiệp (theo tháng cuối cùng đóng BHTN). Nguồn: NĐ 38/2022 (07/2022), NĐ 74/2024 (07/2024),
 * NĐ 293/2025 (01/2026). Có mức mới => thêm dòng
 */
export const LUONG_TOI_THIEU_VUNG: { tuThang: string; mucTheoVung: Record<EVUNG_LUONG, number> }[] =
  [
    {
      tuThang: '2022-07',
      mucTheoVung: { 1: 4_680_000, 2: 4_160_000, 3: 3_640_000, 4: 3_250_000 },
    },
    {
      tuThang: '2024-07',
      mucTheoVung: { 1: 4_960_000, 2: 4_410_000, 3: 3_860_000, 4: 3_450_000 },
    },
    {
      tuThang: '2026-01',
      mucTheoVung: { 1: 5_310_000, 2: 4_730_000, 3: 4_140_000, 4: 3_700_000 },
    },
  ];

/** Luật Việc làm 2025 (74/2025/QH15, hiệu lực 01/01/2026), Điều 38–39 */
export const THANG_BAT_DAU_BHTN = '2009-01'; // BHTN có từ 01/2009
export const TY_LE_TRO_CAP_THAT_NGHIEP = 60; // % bình quân tiền lương đóng BHTN
export const SO_THANG_BINH_QUAN_TCTN = 6; // bình quân của 6 tháng đóng gần nhất
export const HE_SO_TRAN_TCTN = 5; // tối đa 5 × lương tối thiểu vùng
export const SO_THANG_DONG_TOI_THIEU_TCTN = 12; // đóng đủ 12 tháng...
export const SO_THANG_XET_DIEU_KIEN_TCTN = 24; // ...trong 24 tháng trước khi nghỉ
export const SO_THANG_HUONG_TOI_THIEU = 3; // đóng 12–36 tháng => 3 tháng
export const SO_THANG_DONG_CHO_3_THANG = 36;
export const SO_THANG_HUONG_TOI_DA = 12; // sau đó mỗi 12 tháng đóng thêm +1, tối đa 12
export const HAN_NOP_HO_SO_TCTN = 3; // nộp hồ sơ trong 3 tháng kể từ khi nghỉ
