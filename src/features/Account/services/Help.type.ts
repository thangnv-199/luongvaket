import type { RootStackParamList } from 'src/configs/navigation';

/** Nút mở 1 màn hình liên quan ở cuối câu trả lời */
export type ILienKetTroGiup = {
  [K in keyof RootStackParamList]: { nhan: string; manHinh: K; params?: RootStackParamList[K] };
}[keyof RootStackParamList];

/** 1 câu hỏi thường gặp */
export interface ICauHoi {
  id: string; // duy nhất, dùng làm value của AccordionItem
  cauHoi: string;
  traLoi: string;
  lienKet?: ILienKetTroGiup;
}

/** Nhóm câu hỏi theo chủ đề */
export interface INhomCauHoi {
  tieuDe: string;
  dsCauHoi: ICauHoi[];
}

/** Thay đổi của 1 phiên bản (màn Có gì mới) */
export interface IPhienBan {
  phienBan: string; // trùng DeviceInfo.getVersion() của bản phát hành
  ngay: string; // YYYY-MM-DD
  moi?: string[];
  caiThien?: string[];
  suaLoi?: string[];
}
