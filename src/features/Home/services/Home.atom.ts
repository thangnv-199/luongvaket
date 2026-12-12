import { atom } from 'jotai';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';
import { chuanHoaCauHinhTrangChu } from '../utils/home';
import type { ICauHinhTrangChu } from './Home.type';

const cauHinhTrangChuBaseAtom = atom<ICauHinhTrangChu>(chuanHoaCauHinhTrangChu(undefined));
cauHinhTrangChuBaseAtom.onMount = (set) => {
  asyncStorage
    .get<unknown>(ASYNC_STORAGE_KEYS.TRANG_CHU)
    .then((value) => set(chuanHoaCauHinhTrangChu(value)))
    .catch(() => undefined);
};

/**
 * @atom
 * @description Bố cục Trang chủ (thứ tự + thẻ ẩn), đổi ở màn Tuỳ chỉnh trang chủ (HomeCustomize).
 * Mặc định: mọi thẻ hiện theo DS_THE_TRANG_CHU. Có trong file sao lưu (nhóm Cài đặt)
 */
export const cauHinhTrangChuAtom = atom(
  (get) => get(cauHinhTrangChuBaseAtom),
  (_get, set, value: ICauHinhTrangChu) => {
    const cauHinh = chuanHoaCauHinhTrangChu(value);
    set(cauHinhTrangChuBaseAtom, cauHinh);
    asyncStorage.set(ASYNC_STORAGE_KEYS.TRANG_CHU, cauHinh);
  }
);
cauHinhTrangChuAtom.debugLabel = 'cauHinhTrangChuAtom';
