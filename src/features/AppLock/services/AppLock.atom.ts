import { atom } from 'jotai';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';
import { getCheNoiDung, saveCheNoiDung } from 'src/utils/privacyScreen';
import { laThoiGianTuKhoa, THOI_GIAN_TU_KHOA_MAC_DINH, ThoiGianTuKhoa } from './AppLock.enum';

/**
 * @atom
 * @description Đang bật khoá app không. null = chưa đọc xong từ keychain (lúc mở app)
 */
export const appLockEnabledAtom = atom<boolean | null>(null);
appLockEnabledAtom.debugLabel = 'appLockEnabledAtom';

/**
 * @atom
 * @description App đang bị khoá (hiện màn khoá, che nội dung)
 */
export const appLockedAtom = atom(true);
appLockedAtom.debugLabel = 'appLockedAtom';

const thoiGianTuKhoaBaseAtom = atom<ThoiGianTuKhoa>(THOI_GIAN_TU_KHOA_MAC_DINH);
thoiGianTuKhoaBaseAtom.onMount = (set) => {
  asyncStorage
    .get<number>(ASYNC_STORAGE_KEYS.THOI_GIAN_TU_KHOA)
    .then((value) => laThoiGianTuKhoa(value) && set(value));
};

/**
 * @atom
 * @description Rời app bao lâu thì khoá lại khi quay về (ms, 0 = ngay lập tức). Mặc định 30 giây,
 * chọn ở tab Tài khoản, lưu AsyncStorage
 */
export const thoiGianTuKhoaAtom = atom(
  (get) => get(thoiGianTuKhoaBaseAtom),
  (_get, set, value: ThoiGianTuKhoa) => {
    set(thoiGianTuKhoaBaseAtom, value);
    asyncStorage.set(ASYNC_STORAGE_KEYS.THOI_GIAN_TU_KHOA, value);
  }
);
thoiGianTuKhoaAtom.debugLabel = 'thoiGianTuKhoaAtom';

const cheNoiDungBaseAtom = atom(getCheNoiDung());

/**
 * @atom
 * @description Che nội dung app ở danh sách app đang mở (người khác không thấy lương). Mặc định
 * tắt, lưu ở storage native (src/utils/privacyScreen.ts), áp dụng ngay khi đổi
 */
export const cheNoiDungAtom = atom(
  (get) => get(cheNoiDungBaseAtom),
  (_get, set, value: boolean) => {
    set(cheNoiDungBaseAtom, value);
    saveCheNoiDung(value);
  }
);
cheNoiDungAtom.debugLabel = 'cheNoiDungAtom';
