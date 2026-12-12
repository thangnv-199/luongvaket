/**
 * Đổi ngày dương lịch => âm lịch Việt Nam (múi giờ +7), thuật toán của Hồ Ngọc Đức
 * (tính điểm sóc và trung khí theo thiên văn, không cần bảng tra). Hàm thuần, test ở
 * __tests__/amLich.test.ts
 */

const PI = Math.PI;
const INT = Math.floor;
/** Múi giờ Việt Nam */
const MUI_GIO = 7;

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

export interface INgayAm {
  ngay: number;
  thang: number;
  nam: number;
  /** Tháng nhuận */
  nhuan: boolean;
  /** Số ngày Julius của ngày dương (để tính can chi ngày) */
  jd: number;
}

/** Ngày dương => số ngày Julius */
const jdTuNgay = (dd: number, mm: number, yy: number) => {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
  if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  return jd;
};

/** Ngày (số Julius) của điểm sóc thứ k tính từ 1/1/1900 */
const ngaySoc = (k: number) => {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const deltat =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return INT(jd1 + C1 - deltat + 0.5 + MUI_GIO / 24);
};

/** Cung hoàng đạo (0..11, mỗi cung 30°) của mặt trời lúc 0h ngày jdn */
const kinhDoMatTroi = (jdn: number) => {
  const T = (jdn - 2451545.5 - MUI_GIO / 24) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= PI * 2 * INT(L / (PI * 2));
  return INT((L / PI) * 6);
};

/** Ngày bắt đầu tháng 11 âm (tháng chứa đông chí) của năm dương yy */
const thang11 = (yy: number) => {
  const k = INT((jdTuNgay(31, 12, yy) - 2415021) / 29.530588853);
  const nm = ngaySoc(k);
  return kinhDoMatTroi(nm) >= 9 ? ngaySoc(k - 1) : nm;
};

/** Vị trí tháng nhuận (tính từ tháng 11 âm a11): tháng đầu tiên không có trung khí */
const viTriThangNhuan = (a11: number) => {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1;
  let cung = kinhDoMatTroi(ngaySoc(k + i));
  let truoc: number;
  do {
    truoc = cung;
    i++;
    cung = kinhDoMatTroi(ngaySoc(k + i));
  } while (cung !== truoc && i < 14);
  return i - 1;
};

/** Ngày dương (theo giờ máy) => ngày âm */
export const duongSangAm = (ngayDuong: Date): INgayAm => {
  const jd = jdTuNgay(ngayDuong.getDate(), ngayDuong.getMonth() + 1, ngayDuong.getFullYear());
  const yy = ngayDuong.getFullYear();
  const k = INT((jd - 2415021.076998695) / 29.530588853);
  let dauThang = ngaySoc(k + 1);
  if (dauThang > jd) dauThang = ngaySoc(k);

  let a11 = thang11(yy);
  let b11 = a11;
  let nam: number;
  if (a11 >= dauThang) {
    nam = yy;
    a11 = thang11(yy - 1);
  } else {
    nam = yy + 1;
    b11 = thang11(yy + 1);
  }

  const ngay = jd - dauThang + 1;
  const diff = INT((dauThang - a11) / 29);
  let nhuan = false;
  let thang = diff + 11;
  // Năm âm có 13 tháng => có tháng nhuận
  if (b11 - a11 > 365) {
    const viTri = viTriThangNhuan(a11);
    if (diff >= viTri) {
      thang = diff + 10;
      nhuan = diff === viTri;
    }
  }
  if (thang > 12) thang -= 12;
  if (thang >= 11 && diff < 4) nam -= 1;

  return { ngay, thang, nam, nhuan, jd };
};

/** Can chi năm âm: 2026 => "Bính Ngọ" */
export const canChiNam = (nam: number) => `${CAN[(nam + 6) % 10]} ${CHI[(nam + 8) % 12]}`;

/** Can chi của ngày (theo số Julius) */
export const canChiNgay = (jd: number) => `${CAN[(jd + 9) % 10]} ${CHI[(jd + 1) % 12]}`;

/** Ngày âm ngắn: "13/11" , tháng nhuận "13/6 nhuận" */
export const formatNgayAm = ({ ngay, thang, nhuan }: INgayAm) =>
  `${ngay}/${thang}${nhuan ? ' nhuận' : ''}`;

/** Ngày đặc biệt theo âm lịch (Tết, mùng 1, rằm...), không có => null */
export const ngayLeAm = ({ ngay, thang, nhuan }: INgayAm): string | null => {
  if (!nhuan) {
    if (thang === 1 && ngay <= 3) return `Mùng ${ngay} Tết`;
    if (thang === 1 && ngay === 15) return 'Rằm tháng Giêng';
    if (thang === 3 && ngay === 10) return 'Giỗ Tổ Hùng Vương';
    if (thang === 5 && ngay === 5) return 'Tết Đoan Ngọ';
    if (thang === 7 && ngay === 15) return 'Rằm tháng Bảy';
    if (thang === 8 && ngay === 15) return 'Tết Trung Thu';
    if (thang === 12 && ngay === 23) return 'Ông Công Ông Táo';
  }
  if (ngay === 1) return 'Mùng 1';
  if (ngay === 15) return 'Rằm';
  return null;
};
