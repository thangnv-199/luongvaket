/**
 * Thuế thu nhập cá nhân từ tiền lương, tiền công (cư trú, hợp đồng >= 3 tháng). Hằng số theo luật,
 * luật đổi => thêm dòng mới vào cuối bảng (tăng dần theo tuThang).
 */

/** 1 bậc thuế: thu nhập tính thuế/tháng tới `den` (null = không giới hạn) chịu thuế suất % */
export interface IBacThueSuat {
  den: number | null;
  thueSuat: number;
}

/**
 * Biểu thuế lũy tiến từng phần theo tháng.
 * - Luật Thuế TNCN 2007 (sửa 2012): 7 bậc
 * - Luật Thuế TNCN 2025 (109/2025/QH15) Điều 9: 5 bậc, áp dụng cho tiền lương từ kỳ tính thuế 2026
 */
export const BIEU_THUE_TNCN: { tuThang: string; bac: IBacThueSuat[] }[] = [
  {
    tuThang: '2013-07',
    bac: [
      { den: 5_000_000, thueSuat: 5 },
      { den: 10_000_000, thueSuat: 10 },
      { den: 18_000_000, thueSuat: 15 },
      { den: 32_000_000, thueSuat: 20 },
      { den: 52_000_000, thueSuat: 25 },
      { den: 80_000_000, thueSuat: 30 },
      { den: null, thueSuat: 35 },
    ],
  },
  {
    tuThang: '2026-01',
    bac: [
      { den: 10_000_000, thueSuat: 5 },
      { den: 30_000_000, thueSuat: 10 },
      { den: 60_000_000, thueSuat: 20 },
      { den: 100_000_000, thueSuat: 30 },
      { den: null, thueSuat: 35 },
    ],
  },
];

/**
 * Giảm trừ gia cảnh theo tháng (VNĐ): bản thân + mỗi người phụ thuộc.
 * NQ 954/2020/UBTVQH14 (từ 07/2020), NQ 110/2025/UBTVQH15 (từ kỳ tính thuế 2026)
 */
export const GIAM_TRU_GIA_CANH: { tuThang: string; banThan: number; nguoiPhuThuoc: number }[] = [
  { tuThang: '2020-07', banThan: 11_000_000, nguoiPhuThuoc: 4_400_000 },
  { tuThang: '2026-01', banThan: 15_500_000, nguoiPhuThuoc: 6_200_000 },
];

/** Trần lương đóng BHTN = 20 × lương tối thiểu vùng (BHXH, BHYT: 20 × lương cơ sở) */
export const HE_SO_TRAN_BHTN = 20;

/** Số người phụ thuộc tối đa chọn được ở máy tính lương */
export const SO_NGUOI_PHU_THUOC_TOI_DA = 10;
