import { atom, SetStateAction } from 'jotai';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';
import { chuanHoaNgayLuong } from '../utils/payday';
import type { ICauHinhNgayLuong } from './Payday.enum';
import { EVUNG_LUONG } from './SocialInsurance.enum';

/** Cài đặt mặc định (lưu AsyncStorage). Chưa đọc xong / chưa cài => ẩn */
const hienLuongMacDinhBaseAtom = atom(false);
hienLuongMacDinhBaseAtom.onMount = (set) => {
  asyncStorage
    .get<boolean>(ASYNC_STORAGE_KEYS.HIEN_LUONG_MAC_DINH)
    .then((value) => value !== undefined && set(value));
};

/** Đổi bằng nút mắt trong phiên. null = chưa đổi => theo mặc định */
const hienLuongPhienAtom = atom<boolean | null>(null);

/**
 * @atom
 * @description Mặc định hiện số tiền lương khi mở app (cài ở tab Tài khoản). Đổi mặc định thì
 * bỏ lựa chọn tạm trong phiên để áp dụng ngay
 */
export const hienLuongMacDinhAtom = atom(
  (get) => get(hienLuongMacDinhBaseAtom),
  (_get, set, value: boolean) => {
    set(hienLuongMacDinhBaseAtom, value);
    set(hienLuongPhienAtom, null);
    asyncStorage.set(ASYNC_STORAGE_KEYS.HIEN_LUONG_MAC_DINH, value);
  }
);
hienLuongMacDinhAtom.debugLabel = 'hienLuongMacDinhAtom';

/**
 * @atom
 * @description Đang hiện số tiền lương không (nút mắt). Theo mặc định cho tới khi bấm nút mắt;
 * lựa chọn bằng nút mắt chỉ giữ trong phiên, mở lại app => về mặc định
 */
export const hienLuongAtom = atom(
  (get) => get(hienLuongPhienAtom) ?? get(hienLuongMacDinhAtom),
  (get, set, value: SetStateAction<boolean>) => {
    set(hienLuongPhienAtom, typeof value === 'function' ? value(get(hienLuongAtom)) : value);
  }
);
hienLuongAtom.debugLabel = 'hienLuongAtom';

const vungLuongBaseAtom = atom<EVUNG_LUONG>(EVUNG_LUONG.I);
vungLuongBaseAtom.onMount = (set) => {
  asyncStorage
    .get<EVUNG_LUONG>(ASYNC_STORAGE_KEYS.VUNG_LUONG)
    .then((value) => value !== undefined && set(value));
};

/**
 * @atom
 * @description Vùng lương tối thiểu chung: dùng khi nơi làm việc chưa chọn vùng, tính trần BHTN /
 * trợ cấp thất nghiệp, máy tính lương. Mặc định Vùng I, chỉ chọn ở tab Tài khoản > Tính toán
 * (các màn khác chỉ xem), lưu AsyncStorage
 */
export const vungLuongAtom = atom(
  (get) => get(vungLuongBaseAtom),
  (_get, set, value: EVUNG_LUONG) => {
    set(vungLuongBaseAtom, value);
    asyncStorage.set(ASYNC_STORAGE_KEYS.VUNG_LUONG, value);
  }
);
vungLuongAtom.debugLabel = 'vungLuongAtom';

const tangLuongGiaDinhBaseAtom = atom(0);
tangLuongGiaDinhBaseAtom.onMount = (set) => {
  asyncStorage
    .get<number>(ASYNC_STORAGE_KEYS.TANG_LUONG_GIA_DINH)
    .then((value) => value !== undefined && set(value));
};

/**
 * @atom
 * @description Giả định tăng lương đóng BHXH mỗi năm (%) khi ước tính lương hưu (kịch bản đóng
 * tiếp). Mặc định 0%, lưu AsyncStorage
 */
export const tangLuongGiaDinhAtom = atom(
  (get) => get(tangLuongGiaDinhBaseAtom),
  (_get, set, value: number) => {
    set(tangLuongGiaDinhBaseAtom, value);
    asyncStorage.set(ASYNC_STORAGE_KEYS.TANG_LUONG_GIA_DINH, value);
  }
);
tangLuongGiaDinhAtom.debugLabel = 'tangLuongGiaDinhAtom';

const vanDeDaBoQuaBaseAtom = atom<string[]>([]);
vanDeDaBoQuaBaseAtom.onMount = (set) => {
  asyncStorage
    .get<string[]>(ASYNC_STORAGE_KEYS.VAN_DE_BHXH_DA_BO_QUA)
    .then((value) => value !== undefined && set(value));
};

/**
 * @atom
 * @description Key các vấn đề BHXH đã đánh dấu "Đã kiểm tra, bỏ qua" (không tính vào số vấn đề,
 * xem lại ở mục thu gọn). Key gắn với nội dung vấn đề nên dữ liệu đổi => vấn đề mới hiện lại.
 * Ghi: { key, boQua } (bỏ qua / khôi phục), lưu AsyncStorage
 */
export const vanDeDaBoQuaAtom = atom(
  (get) => get(vanDeDaBoQuaBaseAtom),
  (get, set, { key, boQua }: { key: string; boQua: boolean }) => {
    const hienTai = get(vanDeDaBoQuaBaseAtom).filter((item) => item !== key);
    const value = boQua ? [...hienTai, key] : hienTai;
    set(vanDeDaBoQuaBaseAtom, value);
    asyncStorage.set(ASYNC_STORAGE_KEYS.VAN_DE_BHXH_DA_BO_QUA, value);
  }
);
vanDeDaBoQuaAtom.debugLabel = 'vanDeDaBoQuaAtom';

const ngayNhanLuongBaseAtom = atom<ICauHinhNgayLuong>(chuanHoaNgayLuong(undefined));
ngayNhanLuongBaseAtom.onMount = (set) => {
  asyncStorage
    .get<unknown>(ASYNC_STORAGE_KEYS.NGAY_NHAN_LUONG)
    .then((value) => set(chuanHoaNgayLuong(value)))
    .catch(() => undefined);
};

/**
 * @atom
 * @description Ngày nhận lương hằng tháng + quy tắc khi rơi vào cuối tuần, đặt ở tab Tài khoản ›
 * Tính toán (PaydaySetting), dùng đếm ngược ở Trang chủ. Mặc định chưa đặt, lưu AsyncStorage (có
 * trong sao lưu nhóm Cài đặt)
 */
export const ngayNhanLuongAtom = atom(
  (get) => get(ngayNhanLuongBaseAtom),
  (_get, set, value: ICauHinhNgayLuong) => {
    const cauHinh = chuanHoaNgayLuong(value);
    set(ngayNhanLuongBaseAtom, cauHinh);
    asyncStorage.set(ASYNC_STORAGE_KEYS.NGAY_NHAN_LUONG, cauHinh);
  }
);
ngayNhanLuongAtom.debugLabel = 'ngayNhanLuongAtom';
