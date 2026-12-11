import axios from 'axios';
import { chuyenGiaPhuQuy } from '../utils/silver';
import { ghiGia } from './Investment.api';
import { ELOAI_TAI_SAN, ENGUON_GIA } from './Investment.enum';
import { URL_GIA_BAC_PHU_QUY } from './Silver.enum';

/**
 * Lấy bảng giá bạc Phú Quý (trang HTML, đọc bảng giá trong trang) rồi lưu vào lịch sử giá. Trang đổi
 * giao diện mà không đọc được dòng nào => báo lỗi, màn hình hiện giá lưu lần trước / giá tự nhập.
 * Trả về thời điểm lấy (ISO)
 */
export const capNhatGiaBac = async (): Promise<string> => {
  const { data } = await axios.get<string>(URL_GIA_BAC_PHU_QUY, {
    timeout: 15000,
    responseType: 'text',
  });
  const dsGia = chuyenGiaPhuQuy(data);
  if (!dsGia.length) throw new Error('Không đọc được bảng giá bạc Phú Quý');

  const luc = new Date().toISOString();
  for (const gia of dsGia) {
    await ghiGia(ELOAI_TAI_SAN.BAC, { ...gia, nguon: ENGUON_GIA.PHU_QUY }, luc);
  }
  return luc;
};
