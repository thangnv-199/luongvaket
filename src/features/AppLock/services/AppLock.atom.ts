import { atom } from 'jotai';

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
