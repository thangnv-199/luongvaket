import moment from 'moment';
import { DATE_ISO_FORMAT } from 'src/constants';
// Chỉ import type/hàm thuần (không kéo theo SQLite) để test được thuần JS
import {
  EVUNG_LUONG,
  HAN_NOP_HO_SO_TCTN,
  HE_SO_TRAN_LUONG_DONG,
  HE_SO_TRAN_TCTN,
  HE_SO_TRUOT_GIA,
  HE_SO_TRUOT_GIA_TRUOC_1995,
  ITyLeDongBen,
  LUONG_CO_SO,
  LUONG_TOI_THIEU_VUNG,
  MOC_DIEU_KIEN_RUT_MOT_LAN,
  MOC_THANG_TINH_2_THANG,
  SO_NAM_TOI_DA_RUT_MOT_LAN,
  SO_THANG_BINH_QUAN_TCTN,
  SO_THANG_DONG_CHO_3_THANG,
  SO_THANG_DONG_TOI_THIEU_TCTN,
  SO_THANG_HUONG_TOI_DA,
  SO_THANG_HUONG_TOI_THIEU,
  SO_THANG_LUONG_MOI_NAM_TRUOC_2014,
  SO_THANG_LUONG_MOI_NAM_TU_2014,
  SO_THANG_XET_DIEU_KIEN_TCTN,
  THANG_BAT_DAU_BHTN,
  TY_LE_DUOI_1_NAM,
  TY_LE_TRO_CAP_THAT_NGHIEP,
  SO_NAM_DONG_TOI_THIEU_HUU,
  SO_NGAY_NHAC_HET_HAN_BHYT,
  TY_LE_DONG,
} from '../services/SocialInsurance.enum';
import type {
  IBhxhMotLan,
  IGoiYQuaTrinhDong,
  IKhoangTrongBhxh,
  IMucDongBhxh,
  IQuaTrinhDongBhxh,
  ITienDaDong,
  ITienDongBen,
  ITomTatBhxh,
  ITroCapThatNghiep,
} from '../services/SocialInsurance.type';
import { EHINH_THUC_LAM_VIEC } from '../services/Salary.enum';
import type { INoiLamViec } from '../services/Salary.type';
import {
  chiSoThang,
  chuanHoaTen,
  khoangThang,
  nhomTheoCongTy,
  phanTramThayDoi,
  thangHienTaiIso,
  tongSoThang,
} from '.';

type IKhoang = Pick<IQuaTrinhDongBhxh, 'batDau' | 'ketThuc'>;

/** Số tháng đóng tối thiểu để hưởng lương hưu */
export const MOC_HUU_SO_THANG = SO_NAM_DONG_TOI_THIEU_HUU * 12;

/** Số thứ tự tháng => YYYY-MM */
const chiSoSangIso = (chiSo: number) =>
  `${Math.floor(chiSo / 12)}-${String((chiSo % 12) + 1).padStart(2, '0')}`;

/**
 * Khoảng tháng để so sánh thời gian: như khoangThang nhưng giai đoạn mới bắt đầu tháng này
 * (chưa đủ 1 tháng) vẫn tính là [tháng bắt đầu, tháng bắt đầu] để không sinh khoảng trống giả
 */
const khoangSoSanh = (item: IKhoang): [number, number] => {
  const [dau, cuoi] = khoangThang(item);
  return [dau, Math.max(dau, cuoi)];
};

/** Các khoảng tháng không đóng giữa 2 giai đoạn liên tiếp, mới nhất trước */
export const timKhoangTrong = (items: IKhoang[]): IKhoangTrongBhxh[] => {
  const khoang = items.map(khoangSoSanh).sort((a, b) => a[0] - b[0]);
  const ketQua: IKhoangTrongBhxh[] = [];
  let cuoiDaDong = -Infinity;

  khoang.forEach(([dau, cuoi]) => {
    if (cuoiDaDong !== -Infinity && dau > cuoiDaDong + 1) {
      ketQua.push({
        batDau: chiSoSangIso(cuoiDaDong + 1),
        ketThuc: chiSoSangIso(dau - 1),
        soThang: dau - cuoiDaDong - 1,
      });
    }
    cuoiDaDong = Math.max(cuoiDaDong, cuoi);
  });

  return ketQua.reverse();
};

/** id các giai đoạn chồng thời gian với giai đoạn khác (đóng 2 nơi cùng lúc) */
export const timIdTrung = (items: Pick<IQuaTrinhDongBhxh, 'id' | 'batDau' | 'ketThuc'>[]) => {
  const ketQua = new Set<number>();
  const khoang = items.map((item) => ({ id: item.id, k: khoangSoSanh(item) }));
  khoang.forEach((a, i) => {
    khoang.slice(i + 1).forEach((b) => {
      if (a.k[0] <= b.k[1] && b.k[0] <= a.k[1]) {
        ketQua.add(a.id);
        ketQua.add(b.id);
      }
    });
  });
  return ketQua;
};

/** Tổng thời gian đóng, tiến độ tới mốc hưu, khoảng trống, giai đoạn trùng */
export const tomTatBhxh = (list: IQuaTrinhDongBhxh[]): ITomTatBhxh => {
  const tong = tongSoThang(list);
  return {
    tongSoThang: tong,
    phanTramMocHuu: Math.min(100, Math.floor((tong / MOC_HUU_SO_THANG) * 100)),
    soThangConThieu: Math.max(0, MOC_HUU_SO_THANG - tong),
    dangDong: list.some((item) => !item.ketThuc),
    khoangTrong: timKhoangTrong(list),
    idTrung: timIdTrung(list),
  };
};

/** Hình thức thường không đóng BHXH => không gợi ý */
const HINH_THUC_KHONG_GOI_Y = [EHINH_THUC_LAM_VIEC.FREELANCE, EHINH_THUC_LAM_VIEC.THUC_TAP];

/**
 * Gợi ý thêm quá trình đóng từ nơi làm việc (danh sách mới nhất trước), gộp vị trí liền nhau
 * cùng công ty thành 1 giai đoạn. Bỏ qua công ty:
 * - chỉ có vị trí freelance / thực tập
 * - đã có giai đoạn đóng liên kết tới 1 vị trí của công ty, hoặc cùng tên và chồng thời gian
 */
export const goiYQuaTrinhDong = (
  dsNoiLamViec: INoiLamViec[],
  dsQuaTrinh: IQuaTrinhDongBhxh[]
): IGoiYQuaTrinhDong[] =>
  nhomTheoCongTy(dsNoiLamViec)
    .filter((nhom) =>
      nhom.viTri.some((item) => !item.hinhThuc || !HINH_THUC_KHONG_GOI_Y.includes(item.hinhThuc))
    )
    .map((nhom) => ({
      noiLamViecId: nhom.viTri[0].id,
      donVi: nhom.tenCongTy,
      batDau: nhom.viTri.map((item) => item.batDau).sort()[0],
      ketThuc: nhom.dangLam
        ? null
        : nhom.viTri
            .map((item) => item.ketThuc!)
            .sort()
            .reverse()[0],
      ids: nhom.viTri.map((item) => item.id),
    }))
    .filter((goiY) => {
      const [dau, cuoi] = khoangSoSanh(goiY);
      return !dsQuaTrinh.some((qt) => {
        if (qt.noiLamViecId !== null && goiY.ids.includes(qt.noiLamViecId)) return true;
        const [qtDau, qtCuoi] = khoangSoSanh(qt);
        return chuanHoaTen(qt.donVi) === chuanHoaTen(goiY.donVi) && qtDau <= cuoi && dau <= qtCuoi;
      });
    })
    .map(({ ids: _ids, ...goiY }) => goiY);

/** Che mã số: "0123456789" => "******6789" */
export const formatMaSoBhxh = (maSo: string, hien: boolean) =>
  hien ? maSo : `${'*'.repeat(Math.max(0, maSo.length - 4))}${maSo.slice(-4)}`;

/** Trạng thái thẻ BHYT theo hạn (YYYY-MM-DD). Không có hạn / còn lâu => null */
export const trangThaiTheBhyt = (
  hanTheBhyt: string | null | undefined,
  homNay: moment.Moment = moment()
): { hetHan: boolean; soNgayCon: number } | null => {
  if (!hanTheBhyt) return null;
  const soNgayCon = moment(hanTheBhyt, DATE_ISO_FORMAT).diff(homNay.clone().startOf('day'), 'days');
  if (soNgayCon > SO_NGAY_NHAC_HET_HAN_BHYT) return null;
  return { hetHan: soNgayCon < 0, soNgayCon };
};

/** "Đã hết hạn" / "Hết hạn hôm nay" / "Còn 12 ngày" */
export const moTaTrangThaiTheBhyt = ({
  hetHan,
  soNgayCon,
}: {
  hetHan: boolean;
  soNgayCon: number;
}) => (hetHan ? 'Đã hết hạn' : soNgayCon === 0 ? 'Hết hạn hôm nay' : `Còn ${soNgayCon} ngày`);

/** Gom mức đóng theo giai đoạn (giữ thứ tự mới nhất trước như danh sách đầu vào) */
export const nhomMucDongTheoQuaTrinh = (dsMucDong: IMucDongBhxh[]) => {
  const map = new Map<number, IMucDongBhxh[]>();
  dsMucDong.forEach((item) => {
    map.set(item.quaTrinhDongId, [...(map.get(item.quaTrinhDongId) ?? []), item]);
  });
  return map;
};

/**
 * % thay đổi của từng mức đóng so với mức liền trước của cùng giai đoạn.
 * dsMucDongQuaTrinh: mới nhất trước. Mức đầu tiên => không có key
 */
export const phanTramMucDongSoVoiMucTruoc = (dsMucDongQuaTrinh: IMucDongBhxh[]) => {
  const ketQua = new Map<number, number>();
  dsMucDongQuaTrinh.forEach((item, index) => {
    const truoc = dsMucDongQuaTrinh[index + 1];
    if (truoc) ketQua.set(item.id, phanTramThayDoi(item.soTien, truoc.soTien));
  });
  return ketQua;
};

/* ------------------------------ Tiền đã đóng ------------------------------ */

/** Dòng cuối có tuThang <= thang trong bảng tăng dần theo tuThang. Không có => undefined */
const dongApDung = <T extends { tuThang: string }>(bang: T[], thang: string) => {
  for (let i = bang.length - 1; i >= 0; i--) {
    if (bang[i].tuThang <= thang) return bang[i];
  }
  return undefined;
};

/** Tỷ lệ đóng áp dụng cho tháng (YYYY-MM). Trước mốc đầu tiên => dùng mốc đầu tiên */
export const tyLeDongTheoThang = (thang: string) => dongApDung(TY_LE_DONG, thang) ?? TY_LE_DONG[0];

/** Mức lương đóng tối đa của tháng (BHXH, BHYT). Chưa có dữ liệu lương cơ sở => không giới hạn */
export const mucTranTheoThang = (thang: string) => {
  const luongCoSo = dongApDung(LUONG_CO_SO, thang);
  return luongCoSo ? luongCoSo.soTien * HE_SO_TRAN_LUONG_DONG : Infinity;
};

const tienBenRong = (): ITienDongBen => ({ bhxh: 0, bhyt: 0, bhtn: 0, tong: 0 });

/** Cộng tiền 1 tháng của 1 bên: lương đã áp trần × tỷ lệ (%) */
const congTienThang = (ben: ITienDongBen, luongTinh: number, tyLe: ITyLeDongBen) => {
  const bhxh = (luongTinh * tyLe.bhxh) / 100;
  const bhyt = (luongTinh * tyLe.bhyt) / 100;
  const bhtn = (luongTinh * tyLe.bhtn) / 100;
  ben.bhxh += bhxh;
  ben.bhyt += bhyt;
  ben.bhtn += bhtn;
  ben.tong += bhxh + bhyt + bhtn;
  return bhxh + bhyt + bhtn;
};

/**
 * Ước tính tổng tiền đã đóng, cả phần người lao động và phần công ty. Mỗi tháng của mỗi giai đoạn
 * (đang đóng => tới hết tháng trước, như tongSoThang):
 *   tiền = min(mức lương đóng của tháng, 20 × lương cơ sở của tháng) × tỷ lệ đóng của tháng
 * Mức lương đóng của tháng = mức gần nhất có tuThang <= tháng trong cùng giai đoạn; chưa có =>
 * bỏ qua tháng đó (đếm vào soThangThieuMucDong). Giai đoạn trùng thời gian => cộng cả 2.
 * Chưa tính: trần BHTN theo lương tối thiểu vùng, tỷ lệ TNLĐ-BNN 0,3%, làm tròn từng tháng
 */
export const tinhTienDaDong = (
  dsQuaTrinh: IQuaTrinhDongBhxh[],
  dsMucDong: IMucDongBhxh[]
): ITienDaDong => {
  const nguoiLaoDong = tienBenRong();
  const congTy = tienBenRong();
  const theoQuaTrinh: ITienDaDong['theoQuaTrinh'] = new Map();
  let soThangDaTinh = 0;
  let soThangThieuMucDong = 0;

  // Mức đóng mỗi giai đoạn, tăng dần theo tuThang để tra như bảng tỷ lệ
  const mucDongTheoQuaTrinh = nhomMucDongTheoQuaTrinh(dsMucDong);

  dsQuaTrinh.forEach((quaTrinh) => {
    const dsMucDongTang = [...(mucDongTheoQuaTrinh.get(quaTrinh.id) ?? [])].sort((a, b) =>
      a.tuThang.localeCompare(b.tuThang)
    );
    const [dau, cuoi] = khoangThang(quaTrinh);
    const tienQuaTrinh = { nguoiLaoDong: 0, congTy: 0 };

    for (let chiSo = dau; chiSo <= cuoi; chiSo++) {
      const thang = chiSoSangIso(chiSo);
      const mucDong = dongApDung(dsMucDongTang, thang);
      if (!mucDong) {
        soThangThieuMucDong++;
        continue;
      }
      const luongTinh = Math.min(mucDong.soTien, mucTranTheoThang(thang));
      const tyLe = tyLeDongTheoThang(thang);
      tienQuaTrinh.nguoiLaoDong += congTienThang(nguoiLaoDong, luongTinh, tyLe.nguoiLaoDong);
      tienQuaTrinh.congTy += congTienThang(congTy, luongTinh, tyLe.congTy);
      soThangDaTinh++;
    }

    theoQuaTrinh.set(quaTrinh.id, tienQuaTrinh);
  });

  return {
    nguoiLaoDong,
    congTy,
    tong: nguoiLaoDong.tong + congTy.tong,
    soThangDaTinh,
    soThangThieuMucDong,
    theoQuaTrinh,
  };
};

/* ------------------------------ BHXH một lần ------------------------------ */

/**
 * Số tháng trọn không đóng từ sau tháng đóng cuối tới tháng trước (12 tháng nghỉ tính tới tháng
 * liền kề trước tháng nộp hồ sơ). Đang đóng / chưa có giai đoạn nào => null
 */
export const soThangDaNghi = (dsQuaTrinh: IKhoang[]) => {
  if (!dsQuaTrinh.length || dsQuaTrinh.some((item) => !item.ketThuc)) return null;
  const thangCuoi = Math.max(...dsQuaTrinh.map((item) => chiSoThang(item.ketThuc!)));
  return Math.max(0, chiSoThang(thangHienTaiIso()) - 1 - thangCuoi);
};

/** Hệ số trượt giá của tháng đóng (YYYY-MM). Năm chưa có trong bảng (mới hơn) => 1 */
export const heSoTruotGiaTheoThang = (thang: string) => {
  const nam = Number(thang.slice(0, 4));
  if (nam < 1995) return HE_SO_TRUOT_GIA_TRUOC_1995;
  return HE_SO_TRUOT_GIA[nam] ?? 1;
};

/** Số tháng => số năm tính hưởng, tháng lẻ 1–6 => 0,5 năm, 7–11 => 1 năm */
export const lamTronNamDong = (soThang: number) => {
  const le = soThang % 12;
  return Math.floor(soThang / 12) + (le === 0 ? 0 : le <= 6 ? 0.5 : 1);
};

/**
 * Chỉ số tháng => mức lương đóng của tháng (null = đã đóng nhưng chưa nhập mức). Mỗi tháng dương
 * lịch 1 lần (đóng 2 nơi => mức cao hơn), đang đóng => tới hết tháng trước
 */
export const luongTheoThangDong = (dsQuaTrinh: IQuaTrinhDongBhxh[], dsMucDong: IMucDongBhxh[]) => {
  const mucDongTheoQuaTrinh = nhomMucDongTheoQuaTrinh(dsMucDong);
  const luongTheoThang = new Map<number, number | null>();

  dsQuaTrinh.forEach((quaTrinh) => {
    const dsMucDongTang = [...(mucDongTheoQuaTrinh.get(quaTrinh.id) ?? [])].sort((a, b) =>
      a.tuThang.localeCompare(b.tuThang)
    );
    const [dau, cuoi] = khoangThang(quaTrinh);
    for (let chiSo = dau; chiSo <= cuoi; chiSo++) {
      const soTien = dongApDung(dsMucDongTang, chiSoSangIso(chiSo))?.soTien ?? null;
      const cu = luongTheoThang.get(chiSo);
      luongTheoThang.set(chiSo, cu == null ? soTien : Math.max(cu, soTien ?? 0));
    }
  });

  return luongTheoThang;
};

/**
 * Ước tính BHXH một lần (Luật BHXH 2024 Điều 70) nếu rút ở thời điểm hiện tại, lương do doanh
 * nghiệp quyết định:
 * - Mỗi tháng dương lịch tính 1 lần (đóng 2 nơi => lấy mức cao hơn), đang đóng => tới tháng trước
 * - Lương tháng = min(mức đóng, 20 × lương cơ sở) × hệ số trượt giá năm đó
 * - Bình quân = tổng lương tháng / số tháng có mức đóng (toàn bộ thời gian)
 * - Tháng lẻ trước 2014 chuyển sang giai đoạn từ 2014; làm tròn 1–6 tháng = 0,5 năm, 7–11 = 1 năm
 * - Tiền = 1,5 × bình quân × năm trước 2014 + 2 × bình quân × năm từ 2014
 * - Chưa đủ 12 tháng: 22% × tổng lương tháng, tối đa 2 × bình quân
 * Không có tháng nào có mức đóng => null
 */
export const tinhBhxhMotLan = (
  dsQuaTrinh: IQuaTrinhDongBhxh[],
  dsMucDong: IMucDongBhxh[]
): IBhxhMotLan | null => {
  const luongTheoThang = luongTheoThangDong(dsQuaTrinh, dsMucDong);

  let tongLuongDieuChinh = 0;
  let soThangCoLuong = 0;
  let soThangTruoc2014 = 0;
  let soThangTu2014 = 0;
  luongTheoThang.forEach((soTien, chiSo) => {
    const thang = chiSoSangIso(chiSo);
    if (thang < MOC_THANG_TINH_2_THANG) soThangTruoc2014++;
    else soThangTu2014++;
    if (soTien === null) return;
    tongLuongDieuChinh += Math.min(soTien, mucTranTheoThang(thang)) * heSoTruotGiaTheoThang(thang);
    soThangCoLuong++;
  });

  if (!soThangCoLuong) return null;

  const mucBinhQuan = tongLuongDieuChinh / soThangCoLuong;
  const tongSoThangDong = soThangTruoc2014 + soThangTu2014;
  // Tháng lẻ giai đoạn trước 2014 chuyển sang giai đoạn từ 2014
  const soNamTinhTruoc2014 = Math.floor(soThangTruoc2014 / 12);
  const soNamTinhTu2014 = lamTronNamDong(soThangTu2014 + (soThangTruoc2014 % 12));

  const duoi1Nam = tongSoThangDong < 12;
  let soTien: number;
  let biGioiHan = false;
  if (duoi1Nam) {
    const theoTyLe = (tongLuongDieuChinh * TY_LE_DUOI_1_NAM) / 100;
    const toiDa = SO_THANG_LUONG_MOI_NAM_TU_2014 * mucBinhQuan;
    biGioiHan = theoTyLe > toiDa;
    soTien = Math.min(theoTyLe, toiDa);
  } else {
    soTien =
      SO_THANG_LUONG_MOI_NAM_TRUOC_2014 * mucBinhQuan * soNamTinhTruoc2014 +
      SO_THANG_LUONG_MOI_NAM_TU_2014 * mucBinhQuan * soNamTinhTu2014;
  }

  return {
    soTien,
    mucBinhQuan,
    tongLuongDieuChinh,
    soThangCoLuong,
    soThangThieuLuong: luongTheoThang.size - soThangCoLuong,
    soThangTruoc2014,
    soThangTu2014,
    soNamTinhTruoc2014,
    soNamTinhTu2014,
    duoi1Nam,
    biGioiHan,
    coThoiGianTruocMoc: [...luongTheoThang.keys()].some(
      (chiSo) => chiSoSangIso(chiSo) < MOC_DIEU_KIEN_RUT_MOT_LAN
    ),
    duoiSoNamToiDa: tongSoThangDong < SO_NAM_TOI_DA_RUT_MOT_LAN * 12,
    dangDong: dsQuaTrinh.some((item) => !item.ketThuc),
    soThangDaNghi: soThangDaNghi(dsQuaTrinh),
  };
};

/* -------------------------- Trợ cấp thất nghiệp --------------------------- */

/** Số tháng hưởng trợ cấp: 12–36 tháng đóng => 3, sau đó mỗi 12 tháng +1, tối đa 12. <12 => 0 */
export const soThangHuongTroCap = (soThangDong: number) => {
  if (soThangDong < SO_THANG_DONG_TOI_THIEU_TCTN) return 0;
  const them = Math.max(0, Math.floor((soThangDong - SO_THANG_DONG_CHO_3_THANG) / 12));
  return Math.min(SO_THANG_HUONG_TOI_DA, SO_THANG_HUONG_TOI_THIEU + them);
};

/** Mức trần trợ cấp/tháng = 5 × lương tối thiểu vùng tại tháng (trước mốc đầu => mốc đầu) */
export const mucTranTroCap = (thang: string, vung: EVUNG_LUONG) => {
  const dong = dongApDung(LUONG_TOI_THIEU_VUNG, thang) ?? LUONG_TOI_THIEU_VUNG[0];
  return HE_SO_TRAN_TCTN * dong.mucTheoVung[vung];
};

/**
 * Ước tính trợ cấp thất nghiệp (Luật Việc làm 2025, Điều 38–39) nếu nghỉ việc bây giờ (đang đóng)
 * hoặc theo lần nghỉ gần nhất:
 * - Tháng đóng BHTN: mỗi tháng dương lịch 1 lần, từ 01/2009 (chưa trừ thời gian đã hưởng trước đó)
 * - Hằng tháng = min(60% × bình quân 6 tháng gần nhất có mức đóng, 5 × lương tối thiểu vùng
 *   của tháng đóng cuối)
 * - Số tháng hưởng: soThangHuongTroCap; tổng = hằng tháng × số tháng hưởng
 * Không có tháng nào có mức đóng => null
 */
export const tinhTroCapThatNghiep = (
  dsQuaTrinh: IQuaTrinhDongBhxh[],
  dsMucDong: IMucDongBhxh[],
  vung: EVUNG_LUONG
): ITroCapThatNghiep | null => {
  const thangBhtn = [...luongTheoThangDong(dsQuaTrinh, dsMucDong)]
    .filter(([chiSo]) => chiSoSangIso(chiSo) >= THANG_BAT_DAU_BHTN)
    .sort((a, b) => b[0] - a[0]); // mới nhất trước

  const coLuong = thangBhtn
    .filter(([, soTien]) => soTien !== null)
    .slice(0, SO_THANG_BINH_QUAN_TCTN);
  if (!coLuong.length) return null;

  const mucBinhQuan = coLuong.reduce((tong, [, soTien]) => tong + soTien!, 0) / coLuong.length;
  const cuoi = thangBhtn[0][0];
  const thangCuoiDong = chiSoSangIso(cuoi);
  const mucTran = mucTranTroCap(thangCuoiDong, vung);
  const theoTyLe = (mucBinhQuan * TY_LE_TRO_CAP_THAT_NGHIEP) / 100;
  const mucHangThang = Math.min(theoTyLe, mucTran);
  const soThangHuong = soThangHuongTroCap(thangBhtn.length);

  return {
    soThangDongBhtn: thangBhtn.length,
    soThangHuong,
    mucBinhQuan,
    soThangTinhBinhQuan: coLuong.length,
    thangCuoiDong,
    mucTran,
    biGioiHanTran: theoTyLe > mucTran,
    mucHangThang,
    tongTien: mucHangThang * soThangHuong,
    soThangTrongKyXet: thangBhtn.filter(([chiSo]) => chiSo > cuoi - SO_THANG_XET_DIEU_KIEN_TCTN)
      .length,
    dangDong: dsQuaTrinh.some((item) => !item.ketThuc),
    soThangDaNghi: soThangDaNghi(dsQuaTrinh),
  };
};

/** Còn trong hạn nộp hồ sơ (3 tháng kể từ khi nghỉ)? Đang đóng => null. Tính theo tháng trọn */
export const conHanNopHoSoTroCap = (soThangDaNghi: number | null) =>
  soThangDaNghi === null ? null : soThangDaNghi < HAN_NOP_HO_SO_TCTN;
