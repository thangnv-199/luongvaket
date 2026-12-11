import moment from 'moment';
import { formatLuong } from 'src/features/Work/utils';
// Chỉ import type/hằng số (không kéo theo SQLite) để test được thuần JS
import {
  ELOAI_GIAO_DICH,
  EMA_THE_GIOI,
  GRAM_MOI_OUNCE,
  type ICauHinhDauTu,
} from '../services/Investment.enum';
import type { IGiaMoi, IGiaoDichDauTu, IGiaTheGioiResponse } from '../services/Investment.type';

/** Làm tròn số lượng (đơn vị gốc) để tránh sai số số thực: 4 chữ số thập phân */
export const lamTronSoLuong = (soLuong: number) => Math.round(soLuong * 10000) / 10000;

/** Số lượng theo đơn vị nhập => đơn vị gốc (heSo = số đơn vị gốc trong 1 đơn vị nhập) */
export const sangDonViGoc = (soLuong: number, heSo: number) => lamTronSoLuong(soLuong * heSo);

/** Số lượng theo đơn vị gốc => đơn vị khác */
export const tuDonViGoc = (soLuong: number, heSo: number) => lamTronSoLuong(soLuong / heSo);

/** Số thập phân kiểu Việt: 12.5 => "12,5", 3 => "3", tối đa `soLe` chữ số lẻ */
export const formatSoThapPhan = (so: number, soLe = 2) => {
  const [nguyen, le] = (Math.round(so * 10 ** soLe) / 10 ** soLe).toFixed(soLe).split('.');
  const phanNguyen = nguyen.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const phanLe = (le ?? '').replace(/0+$/, '');
  return phanLe ? `${phanNguyen},${phanLe}` : phanNguyen;
};

/**
 * Số lượng (đơn vị gốc) kèm đơn vị, từ ngưỡng đơn vị phụ thì kèm quy đổi:
 * vàng 25 => "25 chỉ (2,5 lượng)", bạc 30 => "30 lượng (1,13 kg)"
 */
export const formatSoLuong = (
  soLuong: number,
  cauHinh: Pick<ICauHinhDauTu, 'dsDonVi' | 'donViPhu'>
) => {
  const chinh = `${formatSoThapPhan(soLuong)} ${cauHinh.dsDonVi[0].nhan}`;
  const phu = cauHinh.donViPhu;
  return phu && soLuong >= phu.nguong
    ? `${chinh} (${formatSoThapPhan(soLuong / phu.heSo)} ${phu.nhan})`
    : chinh;
};

/** Gõ số lượng: chỉ giữ số và 1 dấu thập phân (đổi "." thành ","), tối đa 4 chữ số lẻ */
export const formatSoLuongKhiGo = (text: string) => {
  const [nguyen, ...phanLe] = text
    .replace(/\./g, ',')
    .replace(/[^\d,]/g, '')
    .split(',');
  const so = nguyen.replace(/^0+(?=\d)/, '');
  return phanLe.length ? `${so || '0'},${phanLe.join('').slice(0, 4)}` : so;
};

/** "12,5" => 12.5, rỗng => 0 */
export const soLuongSangSo = (text: string) => Number(text.replace(',', '.') || 0);

/** % lãi/lỗ, 1 chữ số lẻ: "+3,2%", "-1,5%", "0%" */
export const formatPhanTramLai = (phanTram: number) =>
  `${phanTram > 0 ? '+' : ''}${formatSoThapPhan(phanTram, 1)}%`;

/** Body gold-api.com => giá USD/ounce (làm tròn 2 số lẻ) của mã XAU/XAG. Không có giá hợp lệ => null */
export const chuyenGiaTheGioi = (body: IGiaTheGioiResponse, ma: EMA_THE_GIOI): IGiaMoi | null => {
  if (!(body?.price > 0)) return null;
  const niemYet = body.updatedAt ? moment(body.updatedAt, moment.ISO_8601, true) : null;
  return {
    maSanPham: ma,
    giaMuaVao: Math.round(body.price * 100) / 100,
    giaBanRa: null,
    niemYetLuc: niemYet?.isValid() ? niemYet.toISOString() : null,
  };
};

/** Số kiểu "26,240.00" (XML Vietcombank) => 26240. Không đọc được / "-" => null */
const docSoVcb = (chuoi: string | undefined) => {
  const so = Number((chuoi ?? '').replace(/,/g, ''));
  return chuoi && so > 0 ? so : null;
};

/**
 * XML tỷ giá Vietcombank => tỷ giá USD (giaMuaVao = mua tiền mặt, giaBanRa = bán). Không có dòng
 * USD => null. Giờ cập nhật dạng "12/11/2026 10:10:58 AM" (tháng/ngày, giờ Việt Nam, AM/PM tiếng Anh nên đọc theo locale en: app đặt locale vi)
 */
export const chuyenTyGiaVietcombank = (xml: string): IGiaMoi | null => {
  const dong = /<Exrate\s+CurrencyCode="USD"([^>]*)>/.exec(xml)?.[1];
  if (!dong) return null;
  const thuocTinh = (ten: string) => new RegExp(`${ten}="([^"]*)"`).exec(dong)?.[1];
  const ban = docSoVcb(thuocTinh('Sell'));
  const mua = docSoVcb(thuocTinh('Buy')) ?? docSoVcb(thuocTinh('Transfer'));
  if (!mua && !ban) return null;

  const thoiGian = /<DateTime>([^<]+)<\/DateTime>/.exec(xml)?.[1]?.trim();
  const niemYet = thoiGian ? moment(thoiGian, 'M/D/YYYY h:mm:ss A', 'en', true) : null;
  return {
    maSanPham: EMA_THE_GIOI.USD_VND,
    giaMuaVao: (mua ?? ban)!,
    giaBanRa: ban,
    niemYetLuc: niemYet?.isValid() ? niemYet.toISOString() : null,
  };
};

/** Giá thế giới (USD/ounce) × tỷ giá (đ/USD) => đồng / đơn vị gốc (vàng: chỉ, bạc: lượng), chưa gồm thuế, phí */
export const quyDoiGiaTheGioi = (usdMoiOunce: number, tyGia: number, gramMoiDonVi: number) =>
  Math.round(((usdMoiOunce * tyGia) / GRAM_MOI_OUNCE) * gramMoiDonVi);

/** Số USD kiểu Việt: 3648.46 => "3.648,46" */
export const formatUsd = (so: number) => formatSoThapPhan(so, 2);

/** Tình trạng nắm giữ 1 sản phẩm, tính theo giá vốn bình quân gia quyền */
export interface INamGiu {
  maSanPham: string;
  soLuong: number; // đơn vị gốc (vàng: chỉ, bạc: lượng)
  tongVon: number; // vốn của số đang giữ (đã gồm phí mua)
  giaVonBinhQuan: number; // tongVon / soLuong, 0 nếu không còn giữ
  laiDaChot: number; // lãi/lỗ của các lần bán (đã trừ phí bán)
  soGiaoDich: number;
}

/** Thứ tự tính: theo ngày, cùng ngày theo thứ tự nhập */
const theoThuTu = (a: IGiaoDichDauTu, b: IGiaoDichDauTu) =>
  a.ngay === b.ngay ? a.id - b.id : a.ngay < b.ngay ? -1 : 1;

type IGiaoDichTinh = Pick<
  IGiaoDichDauTu,
  'id' | 'maSanPham' | 'loaiGiaoDich' | 'soLuong' | 'donGia' | 'phi' | 'ngay'
>;

/**
 * Nắm giữ từng sản phẩm từ toàn bộ giao dịch (giá vốn bình quân gia quyền):
 * - Mua: cộng số lượng, vốn += số lượng × đơn giá + phí
 * - Bán: vốn giảm theo giá vốn bình quân hiện tại, lãi chốt = tiền bán - phí - vốn của phần bán
 * Bán vượt số đang giữ (dữ liệu sai) => phần vượt không có vốn, số lượng không âm
 */
export const tinhNamGiu = (dsGiaoDich: IGiaoDichTinh[]): INamGiu[] => {
  const ketQua = new Map<string, INamGiu>();

  [...dsGiaoDich].sort(theoThuTu as never).forEach((gd: IGiaoDichTinh) => {
    const hienTai = ketQua.get(gd.maSanPham) ?? {
      maSanPham: gd.maSanPham,
      soLuong: 0,
      tongVon: 0,
      giaVonBinhQuan: 0,
      laiDaChot: 0,
      soGiaoDich: 0,
    };
    hienTai.soGiaoDich += 1;

    if (gd.loaiGiaoDich === ELOAI_GIAO_DICH.MUA) {
      hienTai.soLuong = lamTronSoLuong(hienTai.soLuong + gd.soLuong);
      hienTai.tongVon += gd.soLuong * gd.donGia + gd.phi;
    } else {
      const soBan = Math.min(gd.soLuong, hienTai.soLuong);
      const vonPhanBan = hienTai.soLuong ? (hienTai.tongVon * soBan) / hienTai.soLuong : 0;
      hienTai.laiDaChot += gd.soLuong * gd.donGia - gd.phi - vonPhanBan;
      hienTai.tongVon -= vonPhanBan;
      hienTai.soLuong = lamTronSoLuong(hienTai.soLuong - soBan);
    }

    if (hienTai.soLuong <= 0) {
      hienTai.soLuong = 0;
      hienTai.tongVon = 0;
    }
    hienTai.giaVonBinhQuan = hienTai.soLuong ? hienTai.tongVon / hienTai.soLuong : 0;
    ketQua.set(gd.maSanPham, hienTai);
  });

  return [...ketQua.values()];
};

/**
 * Kiểm tra không có lúc nào bán vượt số đang giữ (tính theo thứ tự ngày).
 * Trả về số lượng vượt lớn nhất (đơn vị gốc), 0 = hợp lệ
 */
export const soLuongBanVuot = (dsGiaoDich: IGiaoDichTinh[], maSanPham: string) => {
  let soDu = 0;
  let vuot = 0;
  [...dsGiaoDich]
    .filter((gd) => gd.maSanPham === maSanPham)
    .sort(theoThuTu as never)
    .forEach((gd: IGiaoDichTinh) => {
      soDu = lamTronSoLuong(soDu + (gd.loaiGiaoDich === ELOAI_GIAO_DICH.MUA ? 1 : -1) * gd.soLuong);
      if (soDu < 0) vuot = Math.max(vuot, -soDu);
    });
  return vuot;
};

/** Giá trị + lãi/lỗ tạm tính của 1 sản phẩm theo giá mua vào hiện tại (null = chưa có giá) */
export const dinhGiaNamGiu = (namGiu: INamGiu, giaMuaVao: number | null) => {
  if (giaMuaVao === null) return { giaTri: null, laiTamTinh: null, phanTram: null };
  const giaTri = namGiu.soLuong * giaMuaVao;
  const laiTamTinh = giaTri - namGiu.tongVon;
  return {
    giaTri,
    laiTamTinh,
    phanTram: namGiu.tongVon ? (laiTamTinh / namGiu.tongVon) * 100 : 0,
  };
};

export interface ITongDanhMuc {
  tongVon: number;
  giaTri: number;
  laiTamTinh: number;
  phanTram: number;
  laiDaChot: number;
  /** Có sản phẩm đang giữ mà chưa có giá => tổng giá trị chưa đủ */
  thieuGia: boolean;
}

/** Tổng danh mục. Sản phẩm chưa có giá: giá trị tạm tính = vốn (lãi 0), đánh dấu thieuGia */
export const tongDanhMuc = (
  dsNamGiu: INamGiu[],
  layGiaMuaVao: (maSanPham: string) => number | null
): ITongDanhMuc => {
  let tongVon = 0;
  let giaTri = 0;
  let laiDaChot = 0;
  let thieuGia = false;

  dsNamGiu.forEach((item) => {
    laiDaChot += item.laiDaChot;
    if (!item.soLuong) return;
    tongVon += item.tongVon;
    const gia = layGiaMuaVao(item.maSanPham);
    if (gia === null) {
      thieuGia = true;
      giaTri += item.tongVon;
    } else {
      giaTri += item.soLuong * gia;
    }
  });

  const laiTamTinh = giaTri - tongVon;
  return {
    tongVon,
    giaTri,
    laiTamTinh,
    phanTram: tongVon ? (laiTamTinh / tongVon) * 100 : 0,
    laiDaChot,
    thieuGia,
  };
};

/** Gộp tổng nhiều danh mục (tab Đầu tư: vàng + bạc) */
export const gopTongDanhMuc = (dsTong: ITongDanhMuc[]): ITongDanhMuc => {
  const tongVon = dsTong.reduce((sum, item) => sum + item.tongVon, 0);
  const giaTri = dsTong.reduce((sum, item) => sum + item.giaTri, 0);
  const laiTamTinh = giaTri - tongVon;
  return {
    tongVon,
    giaTri,
    laiTamTinh,
    phanTram: tongVon ? (laiTamTinh / tongVon) * 100 : 0,
    laiDaChot: dsTong.reduce((sum, item) => sum + item.laiDaChot, 0),
    thieuGia: dsTong.some((item) => item.thieuGia),
  };
};

/** Số tiền, ẩn theo nút mắt (dùng chung trạng thái với lương): 13130000 => "13.130.000đ" */
export const formatTien = (soTien: number, hien = true) => formatLuong(soTien, hien);

/** Lãi/lỗ có dấu: "+1.300.000đ", "-500.000đ", "0đ"; ẩn => "••••••đ" */
export const formatLaiLo = (soTien: number, hien = true) => {
  if (!hien) return formatLuong(soTien, false);
  const lamTron = Math.round(soTien);
  return `${lamTron > 0 ? '+' : lamTron < 0 ? '-' : ''}${formatLuong(Math.abs(lamTron), true)}`;
};

/** Giá theo đơn vị gốc, không có "đ": 13130000 => "13.130.000" */
export const formatGia = (gia: number) => formatSoThapPhan(Math.round(gia), 0);

/** Class màu chữ lãi/lỗ */
export const mauLaiLo = (soTien: number | null) =>
  !soTien || Math.round(soTien) === 0
    ? 'text-muted-foreground'
    : soTien > 0
    ? 'text-success-green'
    : 'text-destructive';
