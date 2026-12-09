import { atom, SetStateAction } from 'jotai';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';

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
