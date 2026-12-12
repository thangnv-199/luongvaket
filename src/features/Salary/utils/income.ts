// Chỉ import type/hàm thuần (không kéo theo SQLite) để test được thuần JS
import type {
  ICotThuNhap,
  IDuLieuThuNhap,
  ILanTangLuong,
  IThongKeTangLuong,
  IThongKeThuNhap,
  IThuNhapCongTy,
  IThuNhapKhac,
  IThuNhapThang,
} from '../services/Income.type';
import type { IMucLuong, INoiLamViec } from '../services/Salary.type';
import { chiSoThang, chuanHoaTen, phanTramThayDoi, thangHienTaiIso } from './index';

/** Thu nhập ngoài công ty (không gắn nơi làm việc): gom vào 1 dòng ở thống kê theo công ty */
export const KEY_KHONG_GAN_CONG_TY = '';
export const TEN_KHONG_GAN_CONG_TY = 'Ngoài công ty';

/** Số thứ tự tháng => YYYY-MM */
export const chiSoSangThangIso = (chiSo: number) =>
  `${Math.floor(chiSo / 12)}-${String((chiSo % 12) + 1).padStart(2, '0')}`;

/** Số thứ tự tháng => năm */
export const namCuaChiSo = (chiSo: number) => Math.floor(chiSo / 12);

/** Rút gọn số tiền cho biểu đồ: 25.500.000 => "25,5tr", 1.200.000.000 => "1,2 tỷ", 500.000 => "500k" */
export const formatTienRutGon = (soTien: number) => {
  const rutGon = (so: number) => String(Math.round(so * 10) / 10).replace('.', ',');
  if (soTien >= 1e9) return `${rutGon(soTien / 1e9)} tỷ`;
  if (soTien >= 1e6) return `${rutGon(soTien / 1e6)}tr`;
  if (soTien >= 1e3) return `${Math.round(soTien / 1e3)}k`;
  return String(soTien);
};

const congThang = (
  map: Map<number, IThuNhapThang>,
  thang: number,
  them: Partial<IThuNhapThang>
) => {
  const cu = map.get(thang) ?? { luong: 0, khac: 0 };
  map.set(thang, { luong: cu.luong + (them.luong ?? 0), khac: cu.khac + (them.khac ?? 0) });
};

const congCongTy = (
  map: Map<number, Map<string, number>>,
  thang: number,
  key: string,
  soTien: number
) => {
  const theoCongTy = map.get(thang) ?? new Map<string, number>();
  theoCongTy.set(key, (theoCongTy.get(key) ?? 0) + soTien);
  map.set(thang, theoCongTy);
};

/**
 * Thu nhập từng tháng:
 * - Lương: mỗi tháng làm ở 1 vị trí (từ tháng bắt đầu tới tháng kết thúc, đang làm => tới tháng
 *   hiện tại) lấy mức lương gần nhất có tháng áp dụng <= tháng đó. Làm song song => cộng.
 *   Tháng chưa có mức nào áp dụng => không tính, ghi vào thangThieuLuong
 * - Ngoài lương: cộng vào tháng nhận
 */
export const tinhDuLieuThuNhap = (
  dsNoiLamViec: INoiLamViec[],
  dsLuong: IMucLuong[],
  dsKhac: IThuNhapKhac[],
  thangHienTai = chiSoThang(thangHienTaiIso())
): IDuLieuThuNhap => {
  const theoThang = new Map<number, IThuNhapThang>();
  const theoCongTyThang = new Map<number, Map<string, number>>();
  const luongCongTyThang = new Map<number, Map<string, number>>();
  const tenCongTy = new Map<string, string>();
  const thangThieuLuong = new Set<number>();
  const viTriTheoId = new Map(dsNoiLamViec.map((item) => [item.id, item]));

  dsNoiLamViec.forEach((viTri) => {
    const key = chuanHoaTen(viTri.tenCongTy);
    if (!tenCongTy.has(key)) tenCongTy.set(key, viTri.tenCongTy);

    // Mức lương của vị trí, mới nhất trước
    const dsMuc = dsLuong
      .filter((item) => item.noiLamViecId === viTri.id)
      .map((item) => ({ thang: chiSoThang(item.tuThang), soTien: item.soTien, id: item.id }))
      .sort((a, b) => b.thang - a.thang || b.id - a.id);

    const dau = chiSoThang(viTri.batDau);
    const cuoi = Math.min(viTri.ketThuc ? chiSoThang(viTri.ketThuc) : thangHienTai, thangHienTai);
    for (let thang = dau; thang <= cuoi; thang++) {
      const muc = dsMuc.find((item) => item.thang <= thang);
      if (!muc) {
        thangThieuLuong.add(thang);
        continue;
      }
      congThang(theoThang, thang, { luong: muc.soTien });
      congCongTy(theoCongTyThang, thang, key, muc.soTien);
      congCongTy(luongCongTyThang, thang, key, muc.soTien);
    }
  });

  dsKhac.forEach((item) => {
    const thang = chiSoThang(item.thang);
    const viTri = item.noiLamViecId ? viTriTheoId.get(item.noiLamViecId) : undefined;
    const key = viTri ? chuanHoaTen(viTri.tenCongTy) : KEY_KHONG_GAN_CONG_TY;
    if (!tenCongTy.has(key)) tenCongTy.set(key, viTri?.tenCongTy ?? TEN_KHONG_GAN_CONG_TY);
    congThang(theoThang, thang, { khac: item.soTien });
    congCongTy(theoCongTyThang, thang, key, item.soTien);
  });

  const dsNam = [...new Set([...theoThang.keys()].map(namCuaChiSo))].sort((a, b) => b - a);

  return {
    theoThang,
    theoCongTyThang,
    luongCongTyThang,
    tenCongTy,
    thangThieuLuong: [...thangThieuLuong].sort((a, b) => a - b),
    dsNam,
  };
};

/** Tổng thu nhập các tháng trong [dau, cuoi] */
const tongTrongKhoang = (theoThang: Map<number, IThuNhapThang>, dau: number, cuoi: number) => {
  let tong = 0;
  theoThang.forEach(({ luong, khac }, thang) => {
    if (thang >= dau && thang <= cuoi) tong += luong + khac;
  });
  return tong;
};

/**
 * Các lần tăng lương trên toàn bộ quá trình (mọi công ty): so tổng lương của mỗi tháng có lương với
 * tháng có lương liền trước (bỏ qua các tháng nghỉ ở giữa), cao hơn => 1 lần tăng. Gồm tăng lương
 * cùng công ty, thăng chức và đổi sang công ty lương cao hơn. Công ty của lần tăng = công ty có
 * lương tăng nhiều nhất trong tháng đó
 */
export const dsLanTangLuong = (duLieu: IDuLieuThuNhap): ILanTangLuong[] => {
  const thangCoLuong = [...duLieu.theoThang.entries()]
    .filter(([, { luong }]) => luong > 0)
    .sort((a, b) => a[0] - b[0]);

  const ketQua: ILanTangLuong[] = [];
  thangCoLuong.forEach(([thang, { luong }], index) => {
    const truoc = thangCoLuong[index - 1];
    if (!truoc || luong <= truoc[1].luong) return;

    const luongTruoc = duLieu.luongCongTyThang.get(truoc[0]) ?? new Map<string, number>();
    let keyTang = '';
    let tangNhieuNhat = -Infinity;
    duLieu.luongCongTyThang.get(thang)?.forEach((soTien, key) => {
      const tang = soTien - (luongTruoc.get(key) ?? 0);
      if (tang > tangNhieuNhat) {
        tangNhieuNhat = tang;
        keyTang = key;
      }
    });

    ketQua.push({
      tenCongTy: duLieu.tenCongTy.get(keyTang) ?? '',
      doiCongTy: !luongTruoc.has(keyTang),
      thang: chiSoSangThangIso(thang),
      tu: truoc[1].luong,
      den: luong,
      phanTram: phanTramThayDoi(luong, truoc[1].luong),
    });
  });

  return ketQua;
};

/**
 * Thống kê tăng lương trong kỳ (nam = null => cả quá trình):
 * - Số lần tăng (mọi công ty) + lần tăng nhiều nhất (% cao nhất) có tháng tăng trong kỳ
 * - 1 năm: % thay đổi lương từ tháng đầu tới tháng cuối có lương trong năm
 * - Cả quá trình: tăng trung bình mỗi năm (kép) từ lương tháng đầu tiên tới tháng gần nhất, cần
 *   cách nhau ít nhất 12 tháng
 */
export const thongKeTangLuong = (duLieu: IDuLieuThuNhap, nam: number | null): IThongKeTangLuong => {
  const trongKy = (thang: number) => nam === null || namCuaChiSo(thang) === nam;

  const dsTang = dsLanTangLuong(duLieu).filter((item) => trongKy(chiSoThang(item.thang)));
  const lonNhat = dsTang.reduce<ILanTangLuong | null>(
    (max, item) =>
      !max || item.phanTram > max.phanTram || (item.phanTram === max.phanTram && item.den > max.den)
        ? item
        : max,
    null
  );

  const thangCoLuong = [...duLieu.theoThang.entries()]
    .filter(([thang, { luong }]) => luong > 0 && trongKy(thang))
    .sort((a, b) => a[0] - b[0]);
  const dau = thangCoLuong[0];
  const cuoi = thangCoLuong[thangCoLuong.length - 1];

  let phanTramTang: number | null = null;
  if (dau && cuoi && cuoi[0] > dau[0]) {
    if (nam !== null) {
      phanTramTang = phanTramThayDoi(cuoi[1].luong, dau[1].luong);
    } else if (cuoi[0] - dau[0] >= 12) {
      const soNam = (cuoi[0] - dau[0]) / 12;
      phanTramTang = Math.round(((cuoi[1].luong / dau[1].luong) ** (1 / soNam) - 1) * 100);
    }
  }

  return {
    soLanTang: dsTang.length,
    lonNhat,
    phanTramTang,
    luongDau: dau?.[1].luong ?? null,
    luongCuoi: cuoi?.[1].luong ?? null,
  };
};

/**
 * Thống kê thu nhập 1 kỳ: nam = năm cụ thể, null = toàn bộ.
 * So với năm trước: năm nay so cùng số tháng (T1 tới tháng hiện tại) của năm trước, năm cũ so cả năm
 */
export const thongKeThuNhap = (
  duLieu: IDuLieuThuNhap,
  nam: number | null,
  thangHienTai = chiSoThang(thangHienTaiIso())
): IThongKeThuNhap => {
  const trongKy = (thang: number) => nam === null || namCuaChiSo(thang) === nam;

  let tongLuong = 0;
  let tongKhac = 0;
  let soThangCoThuNhap = 0;
  duLieu.theoThang.forEach(({ luong, khac }, thang) => {
    if (!trongKy(thang)) return;
    tongLuong += luong;
    tongKhac += khac;
    if (luong + khac > 0) soThangCoThuNhap++;
  });
  const tong = tongLuong + tongKhac;

  let soVoiNamTruoc: number | null = null;
  if (nam !== null) {
    const soThangSoSanh = nam === namCuaChiSo(thangHienTai) ? thangHienTai % 12 : 11;
    const namNay = tongTrongKhoang(duLieu.theoThang, nam * 12, nam * 12 + soThangSoSanh);
    const namTruoc = tongTrongKhoang(
      duLieu.theoThang,
      (nam - 1) * 12,
      (nam - 1) * 12 + soThangSoSanh
    );
    if (namTruoc > 0) soVoiNamTruoc = phanTramThayDoi(namNay, namTruoc);
  }

  // Biểu đồ: 1 năm => 12 tháng; toàn bộ => mỗi năm 1 cột (kể cả năm trống ở giữa)
  let cot: ICotThuNhap[] = [];
  if (nam !== null) {
    cot = Array.from({ length: 12 }, (_, index) => {
      const thang = duLieu.theoThang.get(nam * 12 + index);
      return {
        nam,
        nhan: `T${index + 1}`,
        tieuDe: `Tháng ${index + 1}/${nam}`,
        luong: thang?.luong ?? 0,
        khac: thang?.khac ?? 0,
      };
    });
  } else if (duLieu.dsNam.length) {
    const namDau = duLieu.dsNam[duLieu.dsNam.length - 1];
    const namCuoi = duLieu.dsNam[0];
    cot = Array.from({ length: namCuoi - namDau + 1 }, (_, index) => {
      const namCot = namDau + index;
      let luong = 0;
      let khac = 0;
      duLieu.theoThang.forEach((item, thang) => {
        if (namCuaChiSo(thang) !== namCot) return;
        luong += item.luong;
        khac += item.khac;
      });
      return { nam: namCot, nhan: String(namCot), tieuDe: `Năm ${namCot}`, luong, khac };
    });
  }

  const tienTheoCongTy = new Map<string, number>();
  duLieu.theoCongTyThang.forEach((theoCongTy, thang) => {
    if (!trongKy(thang)) return;
    theoCongTy.forEach((soTien, key) => {
      tienTheoCongTy.set(key, (tienTheoCongTy.get(key) ?? 0) + soTien);
    });
  });
  const theoCongTy: IThuNhapCongTy[] = [...tienTheoCongTy.entries()]
    .filter(([, soTien]) => soTien > 0)
    .map(([key, soTien]) => ({
      tenCongTy: duLieu.tenCongTy.get(key) ?? TEN_KHONG_GAN_CONG_TY,
      soTien,
      phanTram: tong ? Math.round((soTien / tong) * 100) : 0,
    }))
    .sort((a, b) => b.soTien - a.soTien);

  return {
    tong,
    tongLuong,
    tongKhac,
    soThangCoThuNhap,
    binhQuanThang: soThangCoThuNhap ? Math.round(tong / soThangCoThuNhap) : 0,
    soThangThieuLuong: duLieu.thangThieuLuong.filter(trongKy).length,
    soVoiNamTruoc,
    cot,
    theoCongTy,
    tangLuong: thongKeTangLuong(duLieu, nam),
  };
};
