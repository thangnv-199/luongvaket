// Hàm thuần cho thẻ Hoạt động gần đây ở Trang chủ (không kéo theo SQLite) để test được:
// __tests__/homeHoatDong.test.ts
import { tenSanPham } from 'src/features/Investment/services/Investment.config';
import {
  ELOAI_GIAO_DICH,
  ETIEN_TE,
  ICauHinhDauTu,
  LOAI_GIAO_DICH_LABEL,
  TLoaiDauTu,
} from 'src/features/Investment/services/Investment.enum';
import type { IGiaoDichDauTu } from 'src/features/Investment/services/Investment.type';
import { formatSoLuong } from 'src/features/Investment/utils/common';
import { LOAI_MOC_TU_THEM_LABEL } from 'src/features/Work/services/Career.enum';
import type { IMocTuThem } from 'src/features/Work/services/Career.type';
import { LOAI_THU_NHAP_KHAC_LABEL } from 'src/features/Work/services/Income.enum';
import type { IThuNhapKhac } from 'src/features/Work/services/Income.type';
import type { IMucLuong, INoiLamViec } from 'src/features/Work/services/Work.type';
import { isoSangThangHienThi } from 'src/features/Work/utils';
import { ngayHienThi } from './nhacViec';

/** Chạm 1 hoạt động => mở màn tương ứng */
export type IDichHoatDong =
  | { manHinh: 'giaoDich'; loaiTaiSan: TLoaiDauTu; giaoDichId: number }
  | { manHinh: 'danhMuc'; loaiTaiSan: TLoaiDauTu }
  | { manHinh: 'noiLamViec'; noiLamViecId: number }
  | { manHinh: 'mucLuong'; noiLamViecId: number; mucLuongId: number }
  | { manHinh: 'thuNhapKhac'; thuNhapKhacId: number }
  | { manHinh: 'mocTuThem'; mocId: number };

export type TLoaiHoatDong =
  | 'mua'
  | 'ban'
  | 'nhap_giao_dich'
  | 'noi_lam_viec'
  | 'muc_luong'
  | 'thu_nhap_khac'
  | 'moc_tu_them';

export interface IHoatDong {
  key: string;
  loai: TLoaiHoatDong;
  /** Lúc thêm (taoLuc SQLite, UTC "YYYY-MM-DD HH:MM:SS") */
  luc: string;
  tieuDe: string;
  moTa: string;
  /** Số tiền kèm tiền tệ, không có => null */
  soTien: { giaTri: number; tienTe: ETIEN_TE } | null;
  dich: IDichHoatDong;
}

/** Nhập từ file: số giao dịch cùng loại tài sản thêm cùng lúc từ bao nhiêu thì gộp thành 1 dòng */
const SO_GIAO_DICH_GOP = 3;

/**
 * Hoạt động gần đây (mới thêm trước, theo taoLuc): giao dịch mua/bán (nhiều giao dịch cùng loại tài
 * sản thêm cùng lúc = nhập từ file => gộp 1 dòng), nơi làm việc, mức lương, thu nhập ngoài lương,
 * mốc tự thêm. Trả tối đa soLuong dòng
 */
export const taoHoatDongGanDay = ({
  dsGiaoDich,
  dsNoiLamViec,
  dsLuong,
  dsThuNhapKhac,
  dsMocTuThem,
  soLuong = 5,
}: {
  dsGiaoDich: { cauHinh: ICauHinhDauTu; ds: IGiaoDichDauTu[] }[];
  dsNoiLamViec: INoiLamViec[];
  dsLuong: IMucLuong[];
  dsThuNhapKhac: IThuNhapKhac[];
  dsMocTuThem: IMocTuThem[];
  soLuong?: number;
}): IHoatDong[] => {
  const ketQua: (IHoatDong & { id: number })[] = [];

  dsGiaoDich.forEach(({ cauHinh, ds }) => {
    const theoLuc = new Map<string, IGiaoDichDauTu[]>();
    ds.forEach((gd) => theoLuc.set(gd.taoLuc, [...(theoLuc.get(gd.taoLuc) ?? []), gd]));
    theoLuc.forEach((dsCungLuc, luc) => {
      if (dsCungLuc.length >= SO_GIAO_DICH_GOP) {
        ketQua.push({
          key: `nhap:${cauHinh.loaiTaiSan}:${luc}`,
          id: Math.max(...dsCungLuc.map((gd) => gd.id)),
          loai: 'nhap_giao_dich',
          luc,
          tieuDe: `Nhập ${dsCungLuc.length} giao dịch ${cauHinh.tenThuong}`,
          moTa: cauHinh.ten,
          soTien: null,
          dich: { manHinh: 'danhMuc', loaiTaiSan: cauHinh.loaiTaiSan },
        });
        return;
      }
      dsCungLuc.forEach((gd) => {
        const mua = gd.loaiGiaoDich === ELOAI_GIAO_DICH.MUA;
        const thanhTien = gd.soLuong * gd.donGia;
        ketQua.push({
          key: `giao_dich:${gd.id}`,
          id: gd.id,
          loai: mua ? 'mua' : 'ban',
          luc,
          tieuDe: `${LOAI_GIAO_DICH_LABEL[gd.loaiGiaoDich]} ${tenSanPham(cauHinh, gd.maSanPham)}`,
          moTa: `${formatSoLuong(gd.soLuong, cauHinh, gd.maSanPham)} · ${ngayHienThi(gd.ngay)}`,
          soTien: {
            giaTri: mua ? thanhTien + gd.phi : thanhTien - gd.phi,
            tienTe: cauHinh.tienTe,
          },
          dich: { manHinh: 'giaoDich', loaiTaiSan: cauHinh.loaiTaiSan, giaoDichId: gd.id },
        });
      });
    });
  });

  const viTriTheoId = new Map(dsNoiLamViec.map((item) => [item.id, item]));

  dsNoiLamViec.forEach((item) =>
    ketQua.push({
      key: `noi_lam_viec:${item.id}`,
      id: item.id,
      loai: 'noi_lam_viec',
      luc: item.taoLuc,
      tieuDe: `Thêm nơi làm việc ${item.tenCongTy}`,
      moTa: `${item.chucDanh} · từ ${isoSangThangHienThi(item.batDau)}`,
      soTien: null,
      dich: { manHinh: 'noiLamViec', noiLamViecId: item.id },
    })
  );

  dsLuong.forEach((item) => {
    const viTri = viTriTheoId.get(item.noiLamViecId);
    ketQua.push({
      key: `muc_luong:${item.id}`,
      id: item.id,
      loai: 'muc_luong',
      luc: item.taoLuc,
      tieuDe: 'Mức lương',
      moTa: [viTri?.tenCongTy, `từ ${isoSangThangHienThi(item.tuThang)}`]
        .filter(Boolean)
        .join(' · '),
      soTien: { giaTri: item.soTien, tienTe: ETIEN_TE.VND },
      dich: { manHinh: 'mucLuong', noiLamViecId: item.noiLamViecId, mucLuongId: item.id },
    });
  });

  dsThuNhapKhac.forEach((item) =>
    ketQua.push({
      key: `thu_nhap_khac:${item.id}`,
      id: item.id,
      loai: 'thu_nhap_khac',
      luc: item.taoLuc,
      tieuDe: item.ghiChu?.trim() || LOAI_THU_NHAP_KHAC_LABEL[item.loai],
      moTa: `${LOAI_THU_NHAP_KHAC_LABEL[item.loai]} · tháng ${isoSangThangHienThi(item.thang)}`,
      soTien: { giaTri: item.soTien, tienTe: ETIEN_TE.VND },
      dich: { manHinh: 'thuNhapKhac', thuNhapKhacId: item.id },
    })
  );

  dsMocTuThem.forEach((item) =>
    ketQua.push({
      key: `moc_tu_them:${item.id}`,
      id: item.id,
      loai: 'moc_tu_them',
      luc: item.taoLuc,
      tieuDe: item.tieuDe,
      moTa: `${LOAI_MOC_TU_THEM_LABEL[item.loai]} · ${isoSangThangHienThi(item.thang)}`,
      soTien: null,
      dich: { manHinh: 'mocTuThem', mocId: item.id },
    })
  );

  return ketQua
    .sort((a, b) => b.luc.localeCompare(a.luc) || b.id - a.id)
    .slice(0, soLuong)
    .map(({ id: _id, ...item }) => item);
};

/**
 * Lúc thêm => chữ ngắn: "Vừa xong" (dưới 1 phút), "5 phút trước", "3 giờ trước", "Hôm qua",
 * "4 ngày trước" (dưới 7 ngày), còn lại ngày DD/MM/YYYY. luc là UTC của SQLite
 */
export const formatLucThem = (luc: string, bayGio: Date = new Date()) => {
  const thoiDiem = new Date(`${luc.replace(' ', 'T')}Z`);
  if (Number.isNaN(thoiDiem.getTime())) return '';
  const phut = Math.floor((bayGio.getTime() - thoiDiem.getTime()) / 60000);
  if (phut < 1) return 'Vừa xong';
  if (phut < 60) return `${phut} phút trước`;
  const dauNgay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const soNgay = Math.round((dauNgay(bayGio) - dauNgay(thoiDiem)) / 86400000);
  if (soNgay === 0) return `${Math.floor(phut / 60)} giờ trước`;
  if (soNgay === 1) return 'Hôm qua';
  if (soNgay < 7) return `${soNgay} ngày trước`;
  const dd = String(thoiDiem.getDate()).padStart(2, '0');
  const mm = String(thoiDiem.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${thoiDiem.getFullYear()}`;
};
