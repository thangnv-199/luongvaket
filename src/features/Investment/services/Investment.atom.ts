import { atom } from 'jotai';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import asyncStorage from 'src/utils/asyncStorage';
import { chuanHoaThuTu } from '../utils/common';
import { DS_LOAI_DAU_TU } from './Investment.config';
import { TLoaiDauTu } from './Investment.enum';

const danhMucDaChonBaseAtom = atom<TLoaiDauTu[] | undefined>(undefined);
danhMucDaChonBaseAtom.onMount = (set) => {
  asyncStorage
    .get<string[]>(ASYNC_STORAGE_KEYS.DANH_MUC_DAU_TU)
    .then((value) =>
      set(DS_LOAI_DAU_TU.filter((loai) => Array.isArray(value) && value.includes(loai)))
    )
    .catch(() => set([]));
};

/**
 * @atom
 * @description Danh mục đầu tư người dùng chọn hiện ở tab Đầu tư (chỉ là tập hợp, thứ tự hiển thị ở
 * thuTuDanhMucAtom).
 * undefined = đang đọc AsyncStorage. Danh mục có giao dịch được useDanhMucHienThi tự thêm vào
 */
export const danhMucDaChonAtom = atom(
  (get) => get(danhMucDaChonBaseAtom),
  (_get, set, value: TLoaiDauTu[]) => {
    const ds = DS_LOAI_DAU_TU.filter((loai) => value.includes(loai));
    set(danhMucDaChonBaseAtom, ds);
    asyncStorage.set(ASYNC_STORAGE_KEYS.DANH_MUC_DAU_TU, ds);
  }
);
danhMucDaChonAtom.debugLabel = 'danhMucDaChonAtom';

const thuTuDanhMucBaseAtom = atom<TLoaiDauTu[]>(DS_LOAI_DAU_TU);
thuTuDanhMucBaseAtom.onMount = (set) => {
  asyncStorage
    .get<string[]>(ASYNC_STORAGE_KEYS.THU_TU_DANH_MUC_DAU_TU)
    .then((value) => set(chuanHoaThuTu(value)))
    .catch(() => undefined);
};

/**
 * @atom
 * @description Thứ tự danh mục ở tab Đầu tư (đủ mọi loại, kể cả đang ẩn), đổi ở ManageCategorySheet.
 * Mặc định theo DS_LOAI_DAU_TU
 */
export const thuTuDanhMucAtom = atom(
  (get) => get(thuTuDanhMucBaseAtom),
  (_get, set, value: TLoaiDauTu[]) => {
    const ds = chuanHoaThuTu(value);
    set(thuTuDanhMucBaseAtom, ds);
    asyncStorage.set(ASYNC_STORAGE_KEYS.THU_TU_DANH_MUC_DAU_TU, ds);
  }
);
thuTuDanhMucAtom.debugLabel = 'thuTuDanhMucAtom';
