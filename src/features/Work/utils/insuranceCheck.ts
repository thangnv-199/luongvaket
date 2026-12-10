// Chỉ import type/hàm thuần (không kéo theo SQLite) để test được thuần JS
import { EGIOI_TINH } from 'src/features/Account/services/Account.enum';
import {
  ELOAI_VAN_DE_BHXH,
  EMUC_DO_VAN_DE,
  SO_THANG_CAP_NHAT_CHAM,
  SO_THANG_THU_VIEC_TOI_DA,
  TY_LE_DONG_THAP_CANH_BAO,
} from '../services/InsuranceCheck.enum';
import type {
  IKetQuaKiemTraBhxh,
  IVanDeBhxh,
  IVanDeDongThap,
  IVanDeDuoiToiThieu,
  IVanDeKhongDong,
} from '../services/InsuranceCheck.type';
import { EVUNG_LUONG, LUONG_TOI_THIEU_VUNG } from '../services/SocialInsurance.enum';
import type {
  IMucDongBhxh,
  IQuaTrinhDongBhxh,
  IThongTinBhxh,
} from '../services/SocialInsurance.type';
import { EHINH_THUC_LAM_VIEC } from '../services/Work.enum';
import type { IMucLuong, INhomCongTy, INoiLamViec } from '../services/Work.type';
import { chiSoThang, chuanHoaTen, nhomTheoCongTy, thangHienTaiIso } from './index';
import { chiSoSangThangIso, tinhDuLieuThuNhap } from './income';
import { uocTinhLuongHuu } from './pension';
import { tinhLuongTuNet } from './salaryCalculator';
import {
  luongTheoThangDong,
  mucTranTheoThang,
  trangThaiTheBhyt,
  tyLeDongTheoThang,
} from './socialInsurance';

/** Hình thức không bắt buộc đóng BHXH (không phải hợp đồng lao động) */
const KHONG_BAT_BUOC_DONG = [EHINH_THUC_LAM_VIEC.FREELANCE, EHINH_THUC_LAM_VIEC.THUC_TAP];

const THU_TU_MUC_DO = Object.values(EMUC_DO_VAN_DE);

/** Dòng cuối có tuThang <= thang trong bảng tăng dần. Không có => undefined */
const dongApDung = <T extends { tuThang: string }>(bang: T[], thang: string) => {
  for (let i = bang.length - 1; i >= 0; i--) {
    if (bang[i].tuThang <= thang) return bang[i];
  }
  return undefined;
};

/** Khoảng tháng trọn [đầu, cuối] tới tháng trước tháng hiện tại (đang làm/đang đóng => tháng trước) */
const khoangTruocThang = (
  item: { batDau: string; ketThuc: string | null },
  thangHienTai: number
): [number, number] => [
  chiSoThang(item.batDau),
  Math.min(item.ketThuc ? chiSoThang(item.ketThuc) : thangHienTai - 1, thangHienTai - 1),
];

const tong = <T, K extends keyof T>(ds: T[], key: K) =>
  ds.reduce((tongSo, item) => tongSo + (item[key] as number), 0);

/** Gom các tháng (tăng dần) thành khoảng liên tiếp */
const gomKhoang = (dsThang: number[]): [number, number][] => {
  const ketQua: [number, number][] = [];
  dsThang.forEach((thang) => {
    const cuoi = ketQua[ketQua.length - 1];
    if (cuoi && thang === cuoi[1] + 1) cuoi[1] = thang;
    else ketQua.push([thang, thang]);
  });
  return ketQua;
};

const khoangThangIso = ([tu, den]: [number, number]) => ({
  tu: chiSoSangThangIso(tu),
  den: chiSoSangThangIso(den),
  soThang: den - tu + 1,
});

/**
 * Kiểm tra quyền lợi BHXH: đối chiếu nơi làm việc (thời gian, hình thức, lương thực nhận, vùng)
 * với quá trình + mức đóng BHXH. Chỉ xét các tháng trọn tới tháng trước.
 * - Không đóng: tháng làm (toàn/bán thời gian, chưa rõ hình thức) không thuộc quá trình đóng nào.
 *   Khoảng trống ở đầu công việc <= 2 tháng => có thể thử việc; khoảng trống <= 2 tháng ở các
 *   tháng gần đây => có thể VssID chưa cập nhật (nên kiểm tra)
 * - Dưới tối thiểu: mức đóng < lương tối thiểu vùng của tháng (từ khi có bảng lương tối thiểu)
 * - Chưa báo giảm: đã nghỉ ở công ty nhưng quá trình đóng của công ty đó kéo dài quá tháng sau
 * - Đóng thấp: mức đóng < 70% lương gross ước tính từ lương thực nhận (cùng mức đóng), đã áp trần
 * - Thông tin: tháng đã đóng chưa nhập mức đóng, chưa có mã số BHXH, thẻ BHYT hết/sắp hết hạn
 * Quá trình đóng gắn với công ty qua noiLamViecId, không có thì theo tên đơn vị + trùng thời gian
 */
export const kiemTraQuyenLoiBhxh = ({
  dsNoiLamViec,
  dsLuong,
  dsQuaTrinh,
  dsMucDong,
  thongTinBhxh,
  vungChung,
  soNguoiPhuThuoc,
  ngaySinh,
  gioiTinh,
  thangHienTai = chiSoThang(thangHienTaiIso()),
}: {
  dsNoiLamViec: INoiLamViec[]; // mới nhất trước (như API)
  dsLuong: IMucLuong[];
  dsQuaTrinh: IQuaTrinhDongBhxh[];
  dsMucDong: IMucDongBhxh[];
  thongTinBhxh: IThongTinBhxh | null | undefined;
  vungChung: EVUNG_LUONG;
  soNguoiPhuThuoc: number;
  ngaySinh: string | null;
  gioiTinh: EGIOI_TINH | null;
  thangHienTai?: number;
}): IKetQuaKiemTraBhxh => {
  if (!dsNoiLamViec.length || !dsQuaTrinh.length) {
    return { duDuLieu: false, dsVanDe: [], luongHuu: null };
  }

  const dsVanDe: IVanDeBhxh[] = [];
  const dsNhom = nhomTheoCongTy(dsNoiLamViec);

  // Các tháng có đóng (mọi quá trình)
  const thangCoDong = new Set<number>();
  dsQuaTrinh.forEach((quaTrinh) => {
    const [dau, cuoi] = khoangTruocThang(quaTrinh, thangHienTai);
    for (let thang = dau; thang <= cuoi; thang++) thangCoDong.add(thang);
  });

  /* ----------------------- Đi làm nhưng không đóng ------------------------ */
  dsNhom.forEach((nhom) => {
    const viTriBatBuoc = nhom.viTri.filter(
      (item) => !item.hinhThuc || !KHONG_BAT_BUOC_DONG.includes(item.hinhThuc)
    );
    if (!viTriBatBuoc.length) return;

    const thangLam = new Set<number>();
    viTriBatBuoc.forEach((viTri) => {
      const [dau, cuoi] = khoangTruocThang(viTri, thangHienTai);
      for (let thang = dau; thang <= cuoi; thang++) thangLam.add(thang);
    });
    const batDauCongTy = Math.min(...viTriBatBuoc.map((item) => chiSoThang(item.batDau)));
    const thangKhongDong = [...thangLam].filter((thang) => !thangCoDong.has(thang));

    gomKhoang(thangKhongDong.sort((a, b) => a - b)).forEach((khoang) => {
      const { tu, den, soThang } = khoangThangIso(khoang);
      const thuViec = khoang[0] === batDauCongTy && soThang <= SO_THANG_THU_VIEC_TOI_DA;
      const ganDay =
        khoang[1] >= thangHienTai - SO_THANG_CAP_NHAT_CHAM && soThang <= SO_THANG_CAP_NHAT_CHAM;
      const viTri =
        viTriBatBuoc.find((item) => {
          const [dau, cuoi] = khoangTruocThang(item, thangHienTai);
          return khoang[0] >= dau && khoang[0] <= cuoi;
        }) ?? viTriBatBuoc[0];
      const vanDe: IVanDeKhongDong = {
        loai: thuViec ? ELOAI_VAN_DE_BHXH.THU_VIEC : ELOAI_VAN_DE_BHXH.KHONG_DONG,
        mucDo: thuViec || ganDay ? EMUC_DO_VAN_DE.NEN_KIEM_TRA : EMUC_DO_VAN_DE.CAN_XU_LY,
        key: `khong_dong:${chuanHoaTen(nhom.tenCongTy)}:${tu}:${den}`,
        tenCongTy: nhom.tenCongTy,
        noiLamViecId: viTri.id,
        tu,
        den,
        soThang,
        ganDay,
      };
      dsVanDe.push(vanDe);
    });
  });

  /* ---------------------- Gắn quá trình đóng với công ty --------------------- */
  const khoangNhom = (nhom: INhomCongTy): [number, number] => [
    Math.min(...nhom.viTri.map((item) => chiSoThang(item.batDau))),
    nhom.dangLam ? Infinity : Math.max(...nhom.viTri.map((item) => chiSoThang(item.ketThuc!))),
  ];
  const nhomCuaQuaTrinh = (quaTrinh: IQuaTrinhDongBhxh) => {
    if (quaTrinh.noiLamViecId) {
      const nhom = dsNhom.find((item) => item.viTri.some((v) => v.id === quaTrinh.noiLamViecId));
      if (nhom) return nhom;
    }
    const [dau, cuoi] = [
      chiSoThang(quaTrinh.batDau),
      quaTrinh.ketThuc ? chiSoThang(quaTrinh.ketThuc) : Infinity,
    ];
    return dsNhom.find((nhom) => {
      const [dauNhom, cuoiNhom] = khoangNhom(nhom);
      return (
        chuanHoaTen(nhom.tenCongTy) === chuanHoaTen(quaTrinh.donVi) &&
        dau <= cuoiNhom &&
        cuoi >= dauNhom
      );
    });
  };
  /** Vị trí trong nhóm có làm ở tháng (để lấy vùng lương) */
  const viTriTaiThang = (nhom: INhomCongTy | undefined, thang: number) =>
    nhom?.viTri.find((item) => {
      const dau = chiSoThang(item.batDau);
      const cuoi = item.ketThuc ? chiSoThang(item.ketThuc) : Infinity;
      return thang >= dau && thang <= cuoi;
    });

  const duLieuThuNhap = tinhDuLieuThuNhap(dsNoiLamViec, dsLuong, [], thangHienTai);
  const thangBatDauToiThieu = chiSoThang(LUONG_TOI_THIEU_VUNG[0].tuThang);
  // Mức đóng nếu đóng đủ theo lương gross (các tháng bị đóng thấp), để ước tính lương hưu
  const mucDongDu = new Map<number, Map<number, number>>();

  dsQuaTrinh.forEach((quaTrinh) => {
    const nhom = nhomCuaQuaTrinh(quaTrinh);
    const dsMucTang = dsMucDong
      .filter((item) => item.quaTrinhDongId === quaTrinh.id)
      .sort((a, b) => a.tuThang.localeCompare(b.tuThang));
    const [dau, cuoi] = khoangTruocThang(quaTrinh, thangHienTai);

    /* ---------------------- Chưa báo giảm sau khi nghỉ ---------------------- */
    if (nhom && !nhom.dangLam) {
      const thangNghi = khoangNhom(nhom)[1];
      const ketThucDong = quaTrinh.ketThuc ? chiSoThang(quaTrinh.ketThuc) : Infinity;
      if (ketThucDong > thangNghi + 1) {
        dsVanDe.push({
          loai: ELOAI_VAN_DE_BHXH.CHUA_BAO_GIAM,
          mucDo: EMUC_DO_VAN_DE.CAN_XU_LY,
          key: `chua_bao_giam:${quaTrinh.id}:${chiSoSangThangIso(thangNghi)}`,
          quaTrinhDongId: quaTrinh.id,
          donVi: quaTrinh.donVi,
          thangNghi: chiSoSangThangIso(thangNghi),
          ketThucDong: quaTrinh.ketThuc,
        });
      }
    }

    /* ------------------ Dưới tối thiểu vùng + đóng thấp ------------------- */
    const dsDuoiToiThieu: {
      thang: number;
      mucDong: number;
      toiThieu: number;
      vung: EVUNG_LUONG;
    }[] = [];
    const dsDongThap: {
      thang: number;
      mucDong: number;
      gross: number;
      dongDaTran: number;
      grossDaTran: number;
      chenhLech: number;
    }[] = [];

    for (let thang = dau; thang <= cuoi; thang++) {
      const iso = chiSoSangThangIso(thang);
      const mucDong = dongApDung(dsMucTang, iso)?.soTien;
      if (mucDong === undefined) continue;
      const vung = viTriTaiThang(nhom, thang)?.vungLuong ?? vungChung;

      if (thang >= thangBatDauToiThieu) {
        const toiThieu = dongApDung(LUONG_TOI_THIEU_VUNG, iso)!.mucTheoVung[vung];
        if (mucDong < toiThieu) dsDuoiToiThieu.push({ thang, mucDong, toiThieu, vung });
      }

      const net = nhom
        ? duLieuThuNhap.luongCongTyThang.get(thang)?.get(chuanHoaTen(nhom.tenCongTy))
        : undefined;
      if (!net) continue;
      const gross = tinhLuongTuNet(net, {
        soNguoiPhuThuoc,
        vung,
        luongDongBh: mucDong,
        thang: iso,
      }).gross;
      const tran = mucTranTheoThang(iso);
      const dongDaTran = Math.min(mucDong, tran);
      const grossDaTran = Math.min(gross, tran);
      if (grossDaTran && (dongDaTran / grossDaTran) * 100 < TY_LE_DONG_THAP_CANH_BAO) {
        const tyLe = tyLeDongTheoThang(iso);
        const tongTyLe = tyLe.nguoiLaoDong.bhxh + tyLe.nguoiLaoDong.bhyt + tyLe.nguoiLaoDong.bhtn;
        const tongTyLeCongTy = tyLe.congTy.bhxh + tyLe.congTy.bhyt + tyLe.congTy.bhtn;
        dsDongThap.push({
          thang,
          mucDong,
          gross,
          dongDaTran,
          grossDaTran,
          chenhLech: ((grossDaTran - dongDaTran) * (tongTyLe + tongTyLeCongTy)) / 100,
        });
        const duTheoThang = mucDongDu.get(quaTrinh.id) ?? new Map<number, number>();
        duTheoThang.set(thang, grossDaTran);
        mucDongDu.set(quaTrinh.id, duTheoThang);
      }
    }

    gomKhoang(dsDuoiToiThieu.map((item) => item.thang)).forEach((khoang) => {
      const trongKhoang = dsDuoiToiThieu.filter(
        (item) => item.thang >= khoang[0] && item.thang <= khoang[1]
      );
      const { tu, den, soThang } = khoangThangIso(khoang);
      const vanDe: IVanDeDuoiToiThieu = {
        loai: ELOAI_VAN_DE_BHXH.DUOI_TOI_THIEU,
        mucDo: EMUC_DO_VAN_DE.CAN_XU_LY,
        key: `duoi_toi_thieu:${quaTrinh.id}:${tu}:${den}`,
        quaTrinhDongId: quaTrinh.id,
        donVi: quaTrinh.donVi,
        tu,
        den,
        soThang,
        mucDong: Math.min(...trongKhoang.map((item) => item.mucDong)),
        mucToiThieu: Math.max(...trongKhoang.map((item) => item.toiThieu)),
        vung: trongKhoang[0].vung,
      };
      dsVanDe.push(vanDe);
    });

    if (dsDongThap.length) {
      // Mỗi khoảng liên tiếp 1 vấn đề: tỷ lệ, chênh lệch bình quân trên các tháng của khoảng
      gomKhoang(dsDongThap.map((item) => item.thang)).forEach((khoang) => {
        const trongKhoang = dsDongThap.filter(
          (item) => item.thang >= khoang[0] && item.thang <= khoang[1]
        );
        const cuoiKhoang = trongKhoang[trongKhoang.length - 1];
        const { tu, den, soThang } = khoangThangIso(khoang);
        const vanDe: IVanDeDongThap = {
          loai: ELOAI_VAN_DE_BHXH.DONG_THAP,
          mucDo: EMUC_DO_VAN_DE.NEN_KIEM_TRA,
          key: `dong_thap:${quaTrinh.id}:${tu}:${den}`,
          quaTrinhDongId: quaTrinh.id,
          donVi: quaTrinh.donVi,
          tu,
          den,
          soThang,
          mucDong: cuoiKhoang.mucDong,
          grossUocTinh: cuoiKhoang.gross,
          tyLe: Math.round(
            (tong(trongKhoang, 'dongDaTran') / tong(trongKhoang, 'grossDaTran')) * 100
          ),
          chenhLechMoiThang: tong(trongKhoang, 'chenhLech') / trongKhoang.length,
        };
        dsVanDe.push(vanDe);
      });
    }
  });

  /* -------------------------------- Thông tin ------------------------------- */
  const luongTheoThang = luongTheoThangDong(dsQuaTrinh, dsMucDong);
  let soThangThieuMucDong = 0;
  luongTheoThang.forEach((soTien, thang) => {
    if (soTien === null && thang < thangHienTai) soThangThieuMucDong++;
  });
  if (soThangThieuMucDong) {
    dsVanDe.push({
      loai: ELOAI_VAN_DE_BHXH.THIEU_MUC_DONG,
      mucDo: EMUC_DO_VAN_DE.THONG_TIN,
      key: `thieu_muc_dong:${soThangThieuMucDong}`,
      soThang: soThangThieuMucDong,
    });
  }
  if (!thongTinBhxh?.maSoBhxh) {
    dsVanDe.push({
      loai: ELOAI_VAN_DE_BHXH.CHUA_CO_MA_SO,
      mucDo: EMUC_DO_VAN_DE.THONG_TIN,
      key: 'chua_co_ma_so',
    });
  }
  const theBhyt = trangThaiTheBhyt(thongTinBhxh?.hanTheBhyt);
  if (theBhyt && thongTinBhxh?.hanTheBhyt) {
    dsVanDe.push({
      loai: ELOAI_VAN_DE_BHXH.THE_BHYT,
      mucDo: theBhyt.hetHan ? EMUC_DO_VAN_DE.NEN_KIEM_TRA : EMUC_DO_VAN_DE.THONG_TIN,
      key: `the_bhyt:${thongTinBhxh.hanTheBhyt}:${theBhyt.hetHan}`,
      hanThe: thongTinBhxh.hanTheBhyt,
      ...theBhyt,
    });
  }

  /* ------------------ Ảnh hưởng của đóng thấp tới lương hưu ------------------ */
  let luongHuu: IKetQuaKiemTraBhxh['luongHuu'] = null;
  if (mucDongDu.size && ngaySinh && gioiTinh) {
    // Mức đóng từng tháng của các quá trình có tháng đóng thấp, thay bằng mức đóng đủ
    const dsMucDongDu: IMucDongBhxh[] = dsMucDong.filter(
      (item) => !mucDongDu.has(item.quaTrinhDongId)
    );
    mucDongDu.forEach((duTheoThang, quaTrinhDongId) => {
      const quaTrinh = dsQuaTrinh.find((item) => item.id === quaTrinhDongId)!;
      const dsMucTang = dsMucDong
        .filter((item) => item.quaTrinhDongId === quaTrinhDongId)
        .sort((a, b) => a.tuThang.localeCompare(b.tuThang));
      const [dau, cuoi] = khoangTruocThang(quaTrinh, thangHienTai);
      for (let thang = dau; thang <= cuoi; thang++) {
        const iso = chiSoSangThangIso(thang);
        const soTien = duTheoThang.get(thang) ?? dongApDung(dsMucTang, iso)?.soTien;
        if (soTien === undefined) continue;
        dsMucDongDu.push({
          id: -thang,
          quaTrinhDongId,
          tuThang: iso,
          soTien,
          ghiChu: null,
          taoLuc: '',
        });
      }
    });
    const thamSo = { ngaySinh, gioiTinh, dsQuaTrinh, tangLuongMoiNam: 0, thangHienTai };
    const hienTai = uocTinhLuongHuu({ ...thamSo, dsMucDong });
    const neuDongDu = uocTinhLuongHuu({ ...thamSo, dsMucDong: dsMucDongDu });
    const luongHienTai = (hienTai.dongTiep ?? hienTai.dungDong).luongHuu;
    const luongDu = (neuDongDu.dongTiep ?? neuDongDu.dungDong).luongHuu;
    if (luongHienTai !== null && luongDu !== null && luongDu > luongHienTai) {
      luongHuu = { hienTai: luongHienTai, neuDongDu: luongDu };
    }
  }

  dsVanDe.sort((a, b) => {
    const theoMucDo = THU_TU_MUC_DO.indexOf(a.mucDo) - THU_TU_MUC_DO.indexOf(b.mucDo);
    if (theoMucDo) return theoMucDo;
    const tuA = 'tu' in a ? a.tu : 'thangNghi' in a ? a.thangNghi : '';
    const tuB = 'tu' in b ? b.tu : 'thangNghi' in b ? b.thangNghi : '';
    return tuB.localeCompare(tuA);
  });

  return { duDuLieu: true, dsVanDe, luongHuu };
};
