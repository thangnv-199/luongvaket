import { atom } from 'jotai';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';

const phienBanDaXemBaseAtom = atom<string | null | undefined>(undefined);
phienBanDaXemBaseAtom.onMount = (set) => {
  asyncStorage
    .get<string>(ASYNC_STORAGE_KEYS.PHIEN_BAN_DA_XEM)
    .then((value) => set(value ?? null))
    .catch(() => set(null));
};

/**
 * @atom
 * @description Phiên bản app đã mở màn Có gì mới gần nhất. undefined = đang đọc AsyncStorage, null =
 * chưa xem lần nào. Ghi lại khi mở màn Có gì mới
 */
export const phienBanDaXemAtom = atom(
  (get) => get(phienBanDaXemBaseAtom),
  (_get, set, value: string) => {
    set(phienBanDaXemBaseAtom, value);
    asyncStorage.set(ASYNC_STORAGE_KEYS.PHIEN_BAN_DA_XEM, value);
  }
);
phienBanDaXemAtom.debugLabel = 'phienBanDaXemAtom';
