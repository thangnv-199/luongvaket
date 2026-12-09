import { IBaseFilter } from 'src/services/types';
import { EEXAMPLE_STATUS } from './Example.enum';

/** Ví dụ. Field đặt theo API (tiếng Việt không dấu, camelCase) */
export interface IExample {
  id: number;
  ten: string;
  moTa?: string;
  trangThai: EEXAMPLE_STATUS;
  thoiGianTao: string;
}

/** Filter danh sách: extends IBaseFilter */
export interface IExampleFilter extends IBaseFilter {
  tuKhoa?: string;
}

/** Payload: I<Action><Name>Payload */
export interface ICreateExamplePayload {
  ten: string;
  moTa?: string;
}
