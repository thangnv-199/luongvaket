import { IoniconProps } from 'src/components/Icons';

export interface INguonDuLieu {
  ten: string;
  moTa: string;
}

export interface INhomNguonDuLieu {
  tieuDe: string;
  icon: IoniconProps['name'];
  ds: INguonDuLieu[];
}

export interface IMucRiengTu {
  icon: IoniconProps['name'];
  tieuDe: string;
  noiDung: string;
}
