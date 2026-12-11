import axios from 'axios';
import { chuyenGiaPnj } from '../utils/gold';
import { URL_GIA_VANG_PNJ } from './Gold.enum';
import { IGiaVangPnjResponse } from './Gold.type';
import { ghiGia } from './Investment.api';
import { ELOAI_TAI_SAN, ENGUON_GIA } from './Investment.enum';

/**
 * Lấy bảng giá vàng PNJ rồi lưu vào lịch sử giá. Gọi thẳng axios (không qua axiosClient) để lỗi
 * mạng khi tự cập nhật không hiện Toast mỗi lần mở tab: màn hình tự báo "chưa cập nhật được".
 * Trả về thời điểm lấy (ISO)
 */
export const capNhatGiaVang = async (): Promise<string> => {
  const { data } = await axios.get<IGiaVangPnjResponse>(URL_GIA_VANG_PNJ, { timeout: 15000 });
  const dsGia = chuyenGiaPnj(data);
  if (!dsGia.length) throw new Error('Bảng giá PNJ không có dữ liệu');

  const luc = new Date().toISOString();
  for (const gia of dsGia) {
    await ghiGia(ELOAI_TAI_SAN.VANG, { ...gia, nguon: ENGUON_GIA.PNJ }, luc);
  }
  return luc;
};
