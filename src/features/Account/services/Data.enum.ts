import { ASYNC_STORAGE_KEYS } from 'src/constants';

/** Nhóm dữ liệu chọn riêng khi xoá (màn Quản lý dữ liệu) và khi sao lưu / khôi phục */
export enum ENHOM_DU_LIEU {
  CA_NHAN = 'ca_nhan',
  CONG_VIEC = 'cong_viec',
  BHXH = 'bhxh',
  DAU_TU = 'dau_tu',
  LICH_SU_GIA = 'lich_su_gia',
  CAI_DAT = 'cai_dat',
  DU_PHONG = 'du_phong',
}

export interface INhomDuLieu {
  ten: string;
  moTa: string;
  /** Bảng SQLite của nhóm (xoá / sao lưu / khôi phục cả bảng). Bảng mới trong MIGRATIONS phải nằm trong 1 nhóm (có test) */
  dsBang: string[];
  /** Key AsyncStorage đi kèm (xoá, sao lưu cùng nhóm) */
  dsKey: string[];
}

export const NHOM_DU_LIEU: Record<ENHOM_DU_LIEU, INhomDuLieu> = {
  [ENHOM_DU_LIEU.CA_NHAN]: {
    ten: 'Thông tin cá nhân',
    moTa: 'Hồ sơ cá nhân, người phụ thuộc',
    dsBang: ['thong_tin_ca_nhan', 'nguoi_phu_thuoc'],
    dsKey: [],
  },
  [ENHOM_DU_LIEU.CONG_VIEC]: {
    ten: 'Công việc và thu nhập',
    moTa: 'Nơi làm việc, mức lương, thu nhập khác, mốc sự nghiệp',
    dsBang: ['noi_lam_viec', 'muc_luong', 'thu_nhap_khac', 'moc_su_nghiep'],
    dsKey: [],
  },
  [ENHOM_DU_LIEU.BHXH]: {
    ten: 'Bảo hiểm xã hội',
    moTa: 'Sổ BHXH, thẻ BHYT, quá trình và mức đóng, vấn đề đã bỏ qua',
    dsBang: ['bao_hiem_xa_hoi', 'qua_trinh_dong_bhxh', 'muc_dong_bhxh'],
    dsKey: [ASYNC_STORAGE_KEYS.VAN_DE_BHXH_DA_BO_QUA],
  },
  [ENHOM_DU_LIEU.DAU_TU]: {
    ten: 'Đầu tư',
    moTa: 'Giao dịch vàng, bạc, tiền số, coin tự thêm, coin theo dõi, lịch sử nhập từ sàn, danh mục đã chọn',
    dsBang: [
      'giao_dich_dau_tu',
      'san_pham_dau_tu',
      'lan_nhap_giao_dich',
      'lenh_da_nhap',
      'coin_theo_doi',
    ],
    dsKey: [ASYNC_STORAGE_KEYS.DANH_MUC_DAU_TU, ASYNC_STORAGE_KEYS.THU_TU_DANH_MUC_DAU_TU],
  },
  [ENHOM_DU_LIEU.LICH_SU_GIA]: {
    ten: 'Lịch sử giá',
    moTa: 'Giá vàng, bạc, tiền số, tỷ giá đã lưu và giá tự nhập. Giá tự động sẽ được lấy lại',
    dsBang: ['gia_tai_san'],
    dsKey: [],
  },
  [ENHOM_DU_LIEU.CAI_DAT]: {
    ten: 'Cài đặt tính toán',
    moTa: 'Vùng lương tối thiểu, ngày nhận lương, giả định tăng lương, hiện số tiền mặc định, bố cục trang chủ',
    dsBang: [],
    dsKey: [
      ASYNC_STORAGE_KEYS.VUNG_LUONG,
      ASYNC_STORAGE_KEYS.TANG_LUONG_GIA_DINH,
      ASYNC_STORAGE_KEYS.HIEN_LUONG_MAC_DINH,
      ASYNC_STORAGE_KEYS.TRANG_CHU,
      ASYNC_STORAGE_KEYS.NGAY_NHAN_LUONG,
    ],
  },
  [ENHOM_DU_LIEU.DU_PHONG]: {
    ten: 'Bản dự phòng',
    moTa: 'Bản lưu tự động ngay trước lần khôi phục sao lưu gần nhất',
    dsBang: [],
    dsKey: [],
  },
};

export const DS_NHOM_DU_LIEU = Object.values(ENHOM_DU_LIEU);

/** Nhóm chọn được khi sao lưu (bản dự phòng là file riêng trong máy, không đưa vào sao lưu) */
export const DS_NHOM_SAO_LUU = DS_NHOM_DU_LIEU.filter((nhom) => nhom !== ENHOM_DU_LIEU.DU_PHONG);

/** Bảng SQLite của các nhóm */
export const bangCuaNhom = (dsNhom: ENHOM_DU_LIEU[]) =>
  dsNhom.flatMap((nhom) => NHOM_DU_LIEU[nhom].dsBang);

/** Key AsyncStorage của các nhóm */
export const keyCuaNhom = (dsNhom: ENHOM_DU_LIEU[]) =>
  dsNhom.flatMap((nhom) => NHOM_DU_LIEU[nhom].dsKey);

/** Chọn đủ mọi nhóm trong dsDu (mặc định mọi nhóm) */
export const laChonHet = (dsNhom: ENHOM_DU_LIEU[], dsDu: ENHOM_DU_LIEU[] = DS_NHOM_DU_LIEU) =>
  dsDu.every((nhom) => dsNhom.includes(nhom));

/** Đọc danh sách nhóm từ file sao lưu: bỏ giá trị lạ. Không phải mảng => undefined (bản toàn bộ) */
export const chuanHoaDsNhom = (value: unknown): ENHOM_DU_LIEU[] | undefined =>
  Array.isArray(value) ? DS_NHOM_DU_LIEU.filter((nhom) => value.includes(nhom)) : undefined;

/**
 * Gỡ liên kết trỏ tới dòng không còn (sau khi xoá / khôi phục một phần nhóm): quá trình đóng BHXH giữ
 * lại, bỏ liên kết tới nơi làm việc đã mất (như khi xoá 1 nơi làm việc)
 */
export const LENH_GO_LIEN_KET_HONG = [
  'UPDATE qua_trinh_dong_bhxh SET noiLamViecId = NULL WHERE noiLamViecId IS NOT NULL AND noiLamViecId NOT IN (SELECT id FROM noi_lam_viec)',
  'UPDATE thu_nhap_khac SET noiLamViecId = NULL WHERE noiLamViecId IS NOT NULL AND noiLamViecId NOT IN (SELECT id FROM noi_lam_viec)',
  'UPDATE moc_su_nghiep SET noiLamViecId = NULL WHERE noiLamViecId IS NOT NULL AND noiLamViecId NOT IN (SELECT id FROM noi_lam_viec)',
];
