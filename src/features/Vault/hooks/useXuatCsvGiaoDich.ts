import { useState } from 'react';
import Toast from 'react-native-toast-message';
import { xacThucNeuBatKhoa } from 'src/features/AppLock/services';
import { TLoaiDauTu, xuatCsvGiaoDich } from '../services';

/**
 * @hook
 * @description Xuất giao dịch ra CSV (1 danh mục, không truyền => mọi danh mục): xác thực vân tay
 * nếu bật khoá app => hộp thoại lưu file của hệ thống => Toast kết quả
 */
const useXuatCsvGiaoDich = (loaiTaiSan?: TLoaiDauTu) => {
  const [dangXuat, setDangXuat] = useState(false);

  const xuat = async () => {
    if (!(await xacThucNeuBatKhoa('Xác thực để xuất giao dịch'))) return;
    setDangXuat(true);
    try {
      const ketQua = await xuatCsvGiaoDich(loaiTaiSan);
      if (!ketQua) return;
      Toast.show({
        type: 'success',
        text1: `Đã xuất ${ketQua.soGiaoDich} giao dịch`,
        text2: ketQua.tenFile,
      });
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Không xuất được file', text2: String(error) });
    } finally {
      setDangXuat(false);
    }
  };

  return { dangXuat, xuat };
};

export default useXuatCsvGiaoDich;
