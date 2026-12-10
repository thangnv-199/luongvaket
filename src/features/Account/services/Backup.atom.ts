import { atom } from 'jotai';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';

const lanSaoLuuBaseAtom = atom<string | null>(null);
lanSaoLuuBaseAtom.onMount = (set) => {
  asyncStorage
    .get<string>(ASYNC_STORAGE_KEYS.LAN_SAO_LUU_GAN_NHAT)
    .then((value) => value !== undefined && set(value));
};

/**
 * @atom
 * @description Thời điểm sao lưu gần nhất (ISO 8601), null = chưa từng. Đọc từ AsyncStorage khi
 * mount; Backup.api.ts ghi AsyncStorage, màn sao lưu cập nhật atom sau khi lưu xong
 */
export const lanSaoLuuAtom = atom(
  (get) => get(lanSaoLuuBaseAtom),
  (_get, set, value: string) => set(lanSaoLuuBaseAtom, value)
);
lanSaoLuuAtom.debugLabel = 'lanSaoLuuAtom';
