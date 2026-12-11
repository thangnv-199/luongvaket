/** Sàn / nguồn của file nhập giao dịch (lưu ở lan_nhap_giao_dich.nguon, tiền tố của maNgoai) */
export enum ENGUON_NHAP {
  BINANCE = 'binance',
}

/** Cấu hình 1 nguồn nhập ở màn nhập CSV */
export interface ICauHinhNguonNhap {
  ten: string;
  /** Loại file nhận: 'Lịch sử lệnh Spot' */
  loaiFile: string;
  /** Các bước lấy file từ sàn */
  dsBuoc: string[];
}

export const CAU_HINH_NGUON_NHAP: Record<ENGUON_NHAP, ICauHinhNguonNhap> = {
  [ENGUON_NHAP.BINANCE]: {
    ten: 'Binance',
    loaiFile: 'Lịch sử lệnh Spot',
    dsBuoc: [
      'Mở Binance (web hoặc app) › Lệnh › Lệnh Spot › Lịch sử lệnh.',
      'Bấm Xuất (Export), chọn khoảng thời gian, định dạng CSV rồi tải file về máy.',
      'Bấm "Chọn file CSV" bên dưới và chọn file vừa tải.',
    ],
  },
};

/** Thứ tự nguồn ở màn nhập CSV, phần tử đầu là mặc định. Thêm sàn: thêm vào đây + ENGUON_NHAP */
export const DS_NGUON_NHAP: ENGUON_NHAP[] = [ENGUON_NHAP.BINANCE];

/** Lý do 1 lệnh trong file không được nhập */
export enum ELY_DO_BO_QUA {
  /** Lệnh chưa khớp phần nào (huỷ, hết hạn, đang chờ) */
  CHUA_KHOP = 'chua_khop',
  /** Lệnh đang mở (đã khớp 1 phần): nhập sau khi lệnh kết thúc để không thiếu phần khớp sau */
  DANG_MO = 'dang_mo',
  /** Cặp không định giá bằng USDT / stablecoin tương đương (vd. ETHBTC) */
  KHONG_PHAI_USDT = 'khong_phai_usdt',
  /** Dòng thiếu / sai dữ liệu */
  LOI_DONG = 'loi_dong',
}

export const LY_DO_BO_QUA_LABEL: Record<ELY_DO_BO_QUA, string> = {
  [ELY_DO_BO_QUA.CHUA_KHOP]: 'Lệnh chưa khớp (huỷ, hết hạn, đang chờ)',
  [ELY_DO_BO_QUA.DANG_MO]: 'Lệnh đang mở (nhập lại khi lệnh kết thúc)',
  [ELY_DO_BO_QUA.KHONG_PHAI_USDT]: 'Cặp không định giá bằng USDT',
  [ELY_DO_BO_QUA.LOI_DONG]: 'Dòng không đọc được',
};

/** Đồng định giá coi như USDT (stablecoin 1 USD). Dài trước để FDUSD không bị nhận là USD */
export const DS_DONG_DINH_GIA = ['FDUSD', 'USDT', 'USDC'];

/**
 * Tiền tố số lượng trong tên cặp của sàn (1000CAT = 1.000 CAT, 1MBABYDOGE = 1 triệu BABYDOGE):
 * quy về coin gốc để khớp giá CoinGecko. Dài trước
 */
export const TIEN_TO_SO_LUONG: { tienTo: string; heSo: number }[] = [
  { tienTo: '1000000', heSo: 1_000_000 },
  { tienTo: '1M', heSo: 1_000_000 },
  { tienTo: '1000', heSo: 1000 },
];

/** Múi giờ Việt Nam (giờ): ngày giao dịch tính theo giờ Việt Nam */
export const MUI_GIO_VIET_NAM = 7;
