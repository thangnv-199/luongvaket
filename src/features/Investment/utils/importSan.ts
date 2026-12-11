import { docCsv } from 'src/utils/csv';
// Import thẳng từng file (không qua services/index) để dùng được trong test + services
import { CAU_HINH_NGUON_NHAP, ENGUON_NHAP } from '../services/Import.enum';
import type { IGiaoDichNhap, IKetQuaDocFileSan, ILenhSan } from '../services/Import.type';
import { ELOAI_GIAO_DICH, ISanPhamDauTu } from '../services/Investment.enum';
import type { IGiaoDichDauTu, IKetQuaTimCoin } from '../services/Investment.type';
import { lamTronSoLuong } from './common';
import { docLichSuLenhBinance, laLichSuLenhBinance } from './importBinance';

/** Lỗi đọc file nhập (thông báo hiện thẳng cho người dùng) */
export class LoiNhapFile extends Error {}

/**
 * Định dạng file hỗ trợ theo nguồn. Thêm sàn / loại file: thêm 1 phần tử (hàm nhận dạng theo dòng tiêu
 * đề + hàm đọc)
 */
const DS_DINH_DANG = [
  { nguon: ENGUON_NHAP.BINANCE, nhanDang: laLichSuLenhBinance, doc: docLichSuLenhBinance },
];

/**
 * Đọc file CSV của 1 nguồn: nhận dạng định dạng (trong các định dạng của nguồn đó) theo dòng tiêu
 * đề. Không đọc được => LoiNhapFile
 */
export const docFileSan = (
  noiDung: string,
  tenFile: string,
  nguon: ENGUON_NHAP
): IKetQuaDocFileSan => {
  // .xlsx là file zip, bắt đầu bằng "PK"
  if (noiDung.startsWith('PK')) {
    throw new LoiNhapFile('Chưa hỗ trợ file Excel (.xlsx). Hãy xuất lại từ sàn với định dạng CSV');
  }
  const [tieuDe, ...dsDong] = docCsv(noiDung);
  const dinhDang =
    tieuDe && DS_DINH_DANG.find((item) => item.nguon === nguon && item.nhanDang(tieuDe));
  if (!dinhDang) {
    const { ten, loaiFile } = CAU_HINH_NGUON_NHAP[nguon];
    throw new LoiNhapFile(
      `Không nhận ra định dạng file. Với ${ten}, hãy chọn file "${loaiFile}" (CSV) xuất từ ${ten}`
    );
  }
  const ketQua = dinhDang.doc(tieuDe, dsDong, tenFile);
  if (!ketQua.dsLenh.length && !ketQua.dsBoQua.length) {
    throw new LoiNhapFile('File không có lệnh nào');
  }
  return ketQua;
};

/**
 * Lệnh => giao dịch sẽ nhập, cũ trước. gop: các lệnh cùng coin, cùng chiều, cùng ngày thành 1 giao
 * dịch (cộng số lượng + tiền, đơn giá bình quân)
 */
export const gopLenh = (dsLenh: ILenhSan[], gop: boolean): IGiaoDichNhap[] => {
  const theoKhoa = new Map<string, IGiaoDichNhap>();
  const ketQua: IGiaoDichNhap[] = [];

  [...dsLenh]
    .sort((a, b) => a.luc.localeCompare(b.luc) || a.maNgoai.localeCompare(b.maNgoai))
    .forEach((lenh) => {
      const khoa = gop ? `${lenh.kyHieu}|${lenh.loaiGiaoDich}|${lenh.ngay}` : lenh.maNgoai;
      const daCo = theoKhoa.get(khoa);
      if (daCo) {
        daCo.dsMaNgoai.push(lenh.maNgoai);
        daCo.soLuong += lenh.soLuong;
        daCo.tongTien += lenh.tongTien;
        return;
      }
      const moi: IGiaoDichNhap = {
        key: lenh.maNgoai,
        dsMaNgoai: [lenh.maNgoai],
        kyHieu: lenh.kyHieu,
        loaiGiaoDich: lenh.loaiGiaoDich,
        ngay: lenh.ngay,
        luc: lenh.luc,
        soLuong: lenh.soLuong,
        tongTien: lenh.tongTien,
        donGia: 0,
      };
      theoKhoa.set(khoa, moi);
      ketQua.push(moi);
    });

  return ketQua.map((gd) => {
    const soLuong = lamTronSoLuong(gd.soLuong, 8);
    const tongTien = lamTronSoLuong(gd.tongTien, 8);
    return { ...gd, soLuong, tongTien, donGia: Number((tongTien / soLuong).toPrecision(12)) };
  });
};

/** Coin trong danh mục (có sẵn / tự thêm) có ký hiệu trùng. Không có => undefined */
export const khopCoinCoSan = (kyHieu: string, dsSanPham: ISanPhamDauTu[]) =>
  dsSanPham.find((item) => item.tenNgan.toUpperCase() === kyHieu);

/** Kết quả tìm CoinGecko trùng ký hiệu, vốn hoá lớn nhất (hạng nhỏ nhất). Không có => null */
export const chonCoinKhop = (kyHieu: string, dsTim: IKetQuaTimCoin[]) =>
  dsTim
    .filter((item) => item.tenNgan.toUpperCase() === kyHieu)
    .sort((a, b) => (a.hang ?? Infinity) - (b.hang ?? Infinity))[0] ?? null;

type TGiaoDichHienCo = Pick<
  IGiaoDichDauTu,
  'id' | 'maSanPham' | 'loaiGiaoDich' | 'soLuong' | 'ngay'
>;
type TGiaoDichMoi = Pick<IGiaoDichNhap, 'key' | 'loaiGiaoDich' | 'soLuong' | 'ngay' | 'luc'> & {
  maSanPham: string;
};

/**
 * Giao dịch bán mới làm số coin đang giữ bị âm (tính chung với giao dịch đã có theo thứ tự ngày; cùng
 * ngày: giao dịch đã có trước, như thứ tự id sau khi nhập). Lệnh bán vượt không được tính vào số dư
 */
export const dsBanVuot = (dsHienCo: TGiaoDichHienCo[], dsMoi: TGiaoDichMoi[]) => {
  const dsSuKien = [
    ...dsHienCo.map((gd) => ({ ...gd, nhom: 0, thu: String(gd.id).padStart(12, '0'), key: '' })),
    ...dsMoi.map((gd) => ({ ...gd, nhom: 1, thu: gd.luc })),
  ].sort((a, b) => a.ngay.localeCompare(b.ngay) || a.nhom - b.nhom || a.thu.localeCompare(b.thu));

  const soDu = new Map<string, number>();
  const vuot = new Set<string>();
  dsSuKien.forEach((gd) => {
    const dau = gd.loaiGiaoDich === ELOAI_GIAO_DICH.MUA ? 1 : -1;
    const sau = lamTronSoLuong((soDu.get(gd.maSanPham) ?? 0) + dau * gd.soLuong, 8);
    if (sau < 0 && gd.key) {
      vuot.add(gd.key);
      return;
    }
    soDu.set(gd.maSanPham, Math.max(sau, 0));
  });
  return vuot;
};

/** Có giao dịch đã có (nhập tay) cùng coin, cùng chiều, cùng ngày, số lượng lệch <= 0,5% */
export const coTheTrungTay = (
  gd: Pick<TGiaoDichMoi, 'maSanPham' | 'loaiGiaoDich' | 'ngay' | 'soLuong'>,
  dsHienCo: TGiaoDichHienCo[]
) =>
  dsHienCo.some(
    (item) =>
      item.maSanPham === gd.maSanPham &&
      item.loaiGiaoDich === gd.loaiGiaoDich &&
      item.ngay === gd.ngay &&
      Math.abs(item.soLuong - gd.soLuong) <= Math.max(item.soLuong, gd.soLuong) * 0.005
  );
