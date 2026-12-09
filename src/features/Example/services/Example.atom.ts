import { atom } from 'jotai';
import { IExampleFilter } from './Example.type';

/**
 * @atom
 * @description Filter danh sách ví dụ (state dùng chung giữa nhiều màn hình/component).
 * State chỉ dùng trong 1 màn hình thì dùng useState, không tạo atom.
 */
export const exampleFilterAtom = atom<IExampleFilter>({ tuKhoa: '' });
exampleFilterAtom.debugLabel = 'exampleFilterAtom';
