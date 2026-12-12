// Chỉ import type/hằng số (không kéo theo SQLite) để test được thuần JS
import {
  ELOAI_MOC_SU_NGHIEP,
  ENHOM_MOC_SU_NGHIEP,
  LOAI_MOC_TU_THEM_LABEL,
  MOC_THAM_NIEN_NAM,
  SO_THANG_LUONG_THUONG_LON,
} from '../services/Career.enum';
import type {
  IDoanCongTy,
  IMocSuNghiep,
  IMocTuThem,
  ITomTatSuNghiep,
} from '../services/Career.type';
import { ELOAI_THU_NHAP_KHAC, LOAI_THU_NHAP_KHAC_LABEL } from '../services/Income.enum';
import type { IThuNhapKhac } from '../services/Income.type';
import { HINH_THUC_LAM_VIEC_LABEL } from '../services/Salary.enum';
import type { IMucLuong, INoiLamViec } from '../services/Salary.type';
import {
  chiSoThang,
  chuanHoaTen,
  formatSoThang,
  isoSangThangHienThi,
  khoangThang,
  nhomTheoCongTy,
  phanTramThayDoi,
  thangHienTaiIso,
  tomTatCongViec,
  tomTatLuong,
} from './index';
import { chiSoSangThangIso } from './income';

/** Thứ tự trong cùng 1 tháng (theo diễn biến thời gian, sớm trước) */
const THU_TU_TRONG_THANG: ELOAI_MOC_SU_NGHIEP[] = [
  ELOAI_MOC_SU_NGHIEP.BAT_DAU,
  ELOAI_MOC_SU_NGHIEP.VAO_CONG_TY,
  ELOAI_MOC_SU_NGHIEP.DOI_VI_TRI,
  ELOAI_MOC_SU_NGHIEP.THAY_DOI_LUONG,
  ELOAI_MOC_SU_NGHIEP.THUONG,
  ELOAI_MOC_SU_NGHIEP.TU_THEM,
  ELOAI_MOC_SU_NGHIEP.THAM_NIEN,
  ELOAI_MOC_SU_NGHIEP.NGHI_VIEC,
  ELOAI_MOC_SU_NGHIEP.KHOANG_NGHI,
];

const LOAI_THUONG = [ELOAI_THU_NHAP_KHAC.THUONG, ELOAI_THU_NHAP_KHAC.LUONG_THANG_13];

const sapXepTheoBatDau = (a: INoiLamViec, b: INoiLamViec) =>
  a.batDau.localeCompare(b.batDau) || a.id - b.id;

/** Mức lương theo vị trí, cũ nhất trước */
const luongTangDanTheoViTri = (dsLuong: IMucLuong[]) => {
  const map = new Map<number, IMucLuong[]>();
  [...dsLuong]
    .sort((a, b) => a.tuThang.localeCompare(b.tuThang) || a.id - b.id)
    .forEach((item) => map.set(item.noiLamViecId, [...(map.get(item.noiLamViecId) ?? []), item]));
  return map;
};

/** Gộp các khoảng tháng [đầu, cuối] chồng/liền nhau, cũ nhất trước */
const gopKhoang = (dsKhoang: [number, number][]) => {
  const ketQua: [number, number][] = [];
  [...dsKhoang]
    .filter(([dau, cuoi]) => cuoi >= dau)
    .sort((a, b) => a[0] - b[0])
    .forEach(([dau, cuoi]) => {
      const truoc = ketQua[ketQua.length - 1];
      if (truoc && dau <= truoc[1] + 1) truoc[1] = Math.max(truoc[1], cuoi);
      else ketQua.push([dau, cuoi]);
    });
  return ketQua;
};

/** 1,5 => "1,5"; 2 => "2" */
const formatSoLe = (so: number) => String(Math.round(so * 10) / 10).replace('.', ',');

const tenViTri = (viTri: INoiLamViec) => `${viTri.chucDanh} · ${viTri.tenCongTy}`;

/**
 * Các mốc trên Timeline sự nghiệp, mới nhất trước. Tự tạo từ dữ liệu:
 * - Công việc: công việc đầu tiên, vào công ty (kèm % lương so với công ty liền trước), đổi
 *   chức danh/hình thức trong cùng công ty (kèm % lương so với vị trí trước), nghỉ việc, khoảng
 *   nghỉ giữa 2 công việc
 * - Lương: mức lương mới của cùng vị trí (tăng/giảm), thưởng / tháng 13 từ 1 tháng lương trở lên
 * - Thâm niên: tròn 1, 3, 5, 10... năm đi làm (cộng dồn các tháng làm trọn, không tính trùng)
 * - Mốc tự thêm (chứng chỉ, khen thưởng, dự án...)
 */
export const taoTimelineSuNghiep = ({
  dsNoiLamViec,
  dsLuong,
  dsThuNhapKhac,
  dsMocTuThem,
}: {
  dsNoiLamViec: INoiLamViec[]; // mới nhất trước (như API)
  dsLuong: IMucLuong[];
  dsThuNhapKhac: IThuNhapKhac[];
  dsMocTuThem: IMocTuThem[];
}): IMocSuNghiep[] => {
  const dsMoc: IMocSuNghiep[] = [];
  const them = (
    moc: Omit<IMocSuNghiep, 'moTa' | 'phanTram' | 'soTien' | 'loaiTuThem' | 'dich'> &
      Partial<IMocSuNghiep>
  ) =>
    dsMoc.push({ moTa: null, phanTram: null, soTien: null, loaiTuThem: null, dich: null, ...moc });

  const luongTheoViTri = luongTangDanTheoViTri(dsLuong);
  const viTriTheoId = new Map(dsNoiLamViec.map((item) => [item.id, item]));
  const dsNhom = [...nhomTheoCongTy(dsNoiLamViec)].reverse(); // cũ nhất trước

  /* -------------------------------- Công việc ------------------------------- */
  dsNhom.forEach((nhom, index) => {
    const dsViTri = [...nhom.viTri].sort(sapXepTheoBatDau);
    const dau = dsViTri[0];

    // Lương đầu tiên ở công ty này / lương cuối ở công ty liền trước
    const luongDau = dsViTri.map((item) => luongTheoViTri.get(item.id)?.[0]).find(Boolean);
    const nhomTruoc = dsNhom[index - 1];
    const luongCuoiTruoc = nhomTruoc
      ? [...nhomTruoc.viTri]
          .sort(sapXepTheoBatDau)
          .reverse()
          .map((item) => luongTheoViTri.get(item.id)?.at(-1))
          .find(Boolean)
      : undefined;

    if (index === 0) {
      them({
        key: `bat_dau:${dau.id}`,
        loai: ELOAI_MOC_SU_NGHIEP.BAT_DAU,
        nhom: ENHOM_MOC_SU_NGHIEP.CONG_VIEC,
        thang: dau.batDau,
        tieuDe: 'Công việc đầu tiên',
        moTa: tenViTri(dau),
        dich: { manHinh: 'noiLamViec', noiLamViecId: dau.id },
      });
    } else {
      const quayLai = dsNhom
        .slice(0, index)
        .some((item) => chuanHoaTen(item.tenCongTy) === chuanHoaTen(nhom.tenCongTy));
      them({
        key: `vao_cong_ty:${dau.id}`,
        loai: ELOAI_MOC_SU_NGHIEP.VAO_CONG_TY,
        nhom: ENHOM_MOC_SU_NGHIEP.CONG_VIEC,
        thang: dau.batDau,
        tieuDe: `${quayLai ? 'Quay lại' : 'Gia nhập'} ${nhom.tenCongTy}`,
        moTa: dau.hinhThuc
          ? `${dau.chucDanh} · ${HINH_THUC_LAM_VIEC_LABEL[dau.hinhThuc]}`
          : dau.chucDanh,
        phanTram:
          luongDau && luongCuoiTruoc
            ? phanTramThayDoi(luongDau.soTien, luongCuoiTruoc.soTien)
            : null,
        dich: { manHinh: 'noiLamViec', noiLamViecId: dau.id },
      });
    }

    dsViTri.slice(1).forEach((viTri, i) => {
      const truoc = dsViTri[i];
      const doiChucDanh = chuanHoaTen(viTri.chucDanh) !== chuanHoaTen(truoc.chucDanh);
      if (!doiChucDanh && viTri.hinhThuc === truoc.hinhThuc) return;
      const luongMoi = luongTheoViTri.get(viTri.id)?.[0];
      const luongCu = luongTheoViTri.get(truoc.id)?.at(-1);
      const nhanHinhThuc = (item: INoiLamViec) =>
        item.hinhThuc ? HINH_THUC_LAM_VIEC_LABEL[item.hinhThuc] : 'Chưa rõ';
      them({
        key: `doi_vi_tri:${viTri.id}`,
        loai: ELOAI_MOC_SU_NGHIEP.DOI_VI_TRI,
        nhom: ENHOM_MOC_SU_NGHIEP.CONG_VIEC,
        thang: viTri.batDau,
        tieuDe: doiChucDanh
          ? `${truoc.chucDanh} → ${viTri.chucDanh}`
          : `${viTri.chucDanh}: ${nhanHinhThuc(truoc)} → ${nhanHinhThuc(viTri)}`,
        moTa: `${nhom.tenCongTy} · sau ${formatSoThang(
          chiSoThang(viTri.batDau) - chiSoThang(truoc.batDau)
        )}`,
        phanTram: luongMoi && luongCu ? phanTramThayDoi(luongMoi.soTien, luongCu.soTien) : null,
        dich: { manHinh: 'noiLamViec', noiLamViecId: viTri.id },
      });
    });

    if (!nhom.dangLam) {
      const cuoi = [...dsViTri].sort((a, b) => a.ketThuc!.localeCompare(b.ketThuc!)).at(-1)!;
      them({
        key: `nghi_viec:${cuoi.id}`,
        loai: ELOAI_MOC_SU_NGHIEP.NGHI_VIEC,
        nhom: ENHOM_MOC_SU_NGHIEP.CONG_VIEC,
        thang: cuoi.ketThuc!,
        tieuDe: `Rời ${nhom.tenCongTy}`,
        moTa: `Sau ${formatSoThang(nhom.soThang)}`,
        dich: { manHinh: 'noiLamViec', noiLamViecId: cuoi.id },
      });
    }
  });

  // Khoảng nghỉ giữa các công việc (mọi vị trí gộp lại)
  const thangHienTai = chiSoThang(thangHienTaiIso());
  const dsKhoangLam = gopKhoang(
    dsNoiLamViec.map((item) => [
      chiSoThang(item.batDau),
      item.ketThuc ? chiSoThang(item.ketThuc) : thangHienTai,
    ])
  );
  dsKhoangLam.slice(1).forEach(([dau], i) => {
    const tu = dsKhoangLam[i][1] + 1;
    const den = dau - 1;
    them({
      key: `khoang_nghi:${tu}`,
      loai: ELOAI_MOC_SU_NGHIEP.KHOANG_NGHI,
      nhom: ENHOM_MOC_SU_NGHIEP.CONG_VIEC,
      thang: chiSoSangThangIso(tu),
      tieuDe: `Nghỉ ${formatSoThang(den - tu + 1)}`,
      moTa:
        tu === den
          ? `Tháng ${isoSangThangHienThi(chiSoSangThangIso(tu))}`
          : `${isoSangThangHienThi(chiSoSangThangIso(tu))} – ${isoSangThangHienThi(
              chiSoSangThangIso(den)
            )}`,
    });
  });

  /* ---------------------------------- Lương --------------------------------- */
  luongTheoViTri.forEach((dsMuc, noiLamViecId) => {
    const viTri = viTriTheoId.get(noiLamViecId);
    if (!viTri) return;
    dsMuc.slice(1).forEach((muc, i) => {
      const phanTram = phanTramThayDoi(muc.soTien, dsMuc[i].soTien);
      if (!phanTram) return;
      them({
        key: `thay_doi_luong:${muc.id}`,
        loai: ELOAI_MOC_SU_NGHIEP.THAY_DOI_LUONG,
        nhom: ENHOM_MOC_SU_NGHIEP.LUONG,
        thang: muc.tuThang,
        tieuDe: phanTram > 0 ? 'Tăng lương' : 'Giảm lương',
        moTa: tenViTri(viTri),
        phanTram,
        dich: { manHinh: 'mucLuong', noiLamViecId, mucLuongId: muc.id },
      });
    });
  });

  dsThuNhapKhac.forEach((thuNhap) => {
    if (!thuNhap.noiLamViecId || !LOAI_THUONG.includes(thuNhap.loai)) return;
    const viTri = viTriTheoId.get(thuNhap.noiLamViecId);
    const dsMuc = luongTheoViTri.get(thuNhap.noiLamViecId);
    if (!viTri || !dsMuc) return;
    // Lương áp dụng tháng nhận thưởng (trước mức đầu tiên => mức đầu tiên)
    const luong = [...dsMuc].reverse().find((item) => item.tuThang <= thuNhap.thang) ?? dsMuc[0];
    const soThangLuong = thuNhap.soTien / luong.soTien;
    if (soThangLuong < SO_THANG_LUONG_THUONG_LON) return;
    them({
      key: `thuong:${thuNhap.id}`,
      loai: ELOAI_MOC_SU_NGHIEP.THUONG,
      nhom: ENHOM_MOC_SU_NGHIEP.LUONG,
      thang: thuNhap.thang,
      tieuDe: thuNhap.ghiChu?.trim() || LOAI_THU_NHAP_KHAC_LABEL[thuNhap.loai],
      moTa: `${viTri.tenCongTy} · ≈ ${formatSoLe(soThangLuong)} tháng lương`,
      soTien: thuNhap.soTien,
      dich: { manHinh: 'thuNhapKhac', thuNhapKhacId: thuNhap.id },
    });
  });

  /* -------------------------------- Thâm niên ------------------------------- */
  // Chỉ tính tháng làm trọn (đang làm => tới tháng trước), như tổng thời gian đi làm
  let daLam = 0;
  const dsMocThang = MOC_THAM_NIEN_NAM.map((nam) => nam * 12);
  gopKhoang(dsNoiLamViec.map(khoangThang)).forEach(([dau, cuoi]) => {
    const soThang = cuoi - dau + 1;
    dsMocThang
      .filter((moc) => moc > daLam && moc <= daLam + soThang)
      .forEach((moc) => {
        them({
          key: `tham_nien:${moc}`,
          loai: ELOAI_MOC_SU_NGHIEP.THAM_NIEN,
          nhom: ENHOM_MOC_SU_NGHIEP.THAM_NIEN,
          thang: chiSoSangThangIso(dau + moc - daLam - 1),
          tieuDe: `Tròn ${moc / 12} năm đi làm`,
        });
      });
    daLam += soThang;
  });

  /* -------------------------------- Tự thêm --------------------------------- */
  dsMocTuThem.forEach((moc) => {
    const viTri = moc.noiLamViecId ? viTriTheoId.get(moc.noiLamViecId) : undefined;
    them({
      key: `tu_them:${moc.id}`,
      loai: ELOAI_MOC_SU_NGHIEP.TU_THEM,
      nhom: ENHOM_MOC_SU_NGHIEP.TU_THEM,
      thang: moc.thang,
      tieuDe: moc.tieuDe,
      moTa: [LOAI_MOC_TU_THEM_LABEL[moc.loai], viTri?.tenCongTy, moc.moTa?.trim()]
        .filter(Boolean)
        .join(' · '),
      loaiTuThem: moc.loai,
      dich: { manHinh: 'mocTuThem', mocId: moc.id },
    });
  });

  return dsMoc.sort(
    (a, b) =>
      b.thang.localeCompare(a.thang) ||
      THU_TU_TRONG_THANG.indexOf(b.loai) - THU_TU_TRONG_THANG.indexOf(a.loai)
  );
};

/**
 * Tổng quan sự nghiệp: thời gian đi làm, số công ty, số lần đổi vị trí / tăng lương (đếm từ các
 * mốc), lương hiện tại so với lương đầu tiên + tăng kép mỗi năm, công ty lâu nhất, thời gian trung
 * bình mỗi công ty, các đoạn công ty cho dải thời gian
 */
export const tomTatSuNghiep = ({
  dsNoiLamViec,
  dsLuong,
  dsMoc,
}: {
  dsNoiLamViec: INoiLamViec[];
  dsLuong: IMucLuong[];
  dsMoc: IMocSuNghiep[];
}): ITomTatSuNghiep => {
  const tomTat = tomTatCongViec(dsNoiLamViec);
  const dsNhom = nhomTheoCongTy(dsNoiLamViec);
  const thangHienTai = chiSoThang(thangHienTaiIso());

  const luongTang = [...dsLuong].sort((a, b) => a.tuThang.localeCompare(b.tuThang) || a.id - b.id);
  const dau = luongTang[0] ?? null;
  const hienTai = tomTatLuong(dsNoiLamViec, dsLuong).hienTai ?? luongTang.at(-1) ?? null;
  const heSoLuong = dau && hienTai ? hienTai.soTien / dau.soTien : null;
  const soThangGiua = dau && hienTai ? chiSoThang(hienTai.tuThang) - chiSoThang(dau.tuThang) : 0;

  return {
    tongSoThang: tomTat.tongSoThang,
    soCongTy: tomTat.soCongTy,
    soLanDoiViTri: dsMoc.filter((item) => item.loai === ELOAI_MOC_SU_NGHIEP.DOI_VI_TRI).length,
    soLanTangLuong: dsMoc.filter(
      (item) =>
        [
          ELOAI_MOC_SU_NGHIEP.THAY_DOI_LUONG,
          ELOAI_MOC_SU_NGHIEP.DOI_VI_TRI,
          ELOAI_MOC_SU_NGHIEP.VAO_CONG_TY,
        ].includes(item.loai) && (item.phanTram ?? 0) > 0
    ).length,
    luongDau: dau?.soTien ?? null,
    luongHienTai: hienTai?.soTien ?? null,
    heSoLuong,
    tangTrungBinhNam:
      heSoLuong && soThangGiua >= 12
        ? Math.round((Math.pow(heSoLuong, 12 / soThangGiua) - 1) * 100)
        : null,
    lauNhat: tomTat.lauNhat,
    trungBinhMoiCongTy: dsNhom.length
      ? Math.round(dsNhom.reduce((tong, item) => tong + item.soThang, 0) / dsNhom.length)
      : 0,
    dsDoan: [...dsNhom].reverse().map(
      (nhom): IDoanCongTy => ({
        tenCongTy: nhom.tenCongTy,
        dau: Math.min(...nhom.viTri.map((item) => chiSoThang(item.batDau))),
        cuoi: nhom.dangLam
          ? thangHienTai
          : Math.max(...nhom.viTri.map((item) => chiSoThang(item.ketThuc!))),
        dangLam: nhom.dangLam,
      })
    ),
  };
};

/** Hệ số lương: 2.4 => "×2,4" */
export const formatHeSo = (heSo: number) => `×${formatSoLe(heSo)}`;
