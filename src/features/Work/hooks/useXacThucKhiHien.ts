import { useCallback, useRef } from 'react';
import { xacThucThietBi } from 'src/features/AppLock/services';

/**
 * @hook
 * @description Xác thực vân tay/mã PIN trước khi hiện thông tin nhạy cảm (số tiền lương, mã số
 * BHXH...). Trả về hàm xacThuc(): true nếu được hiện. Máy chưa đặt khoá màn hình (không có cách
 * xác thực) => cho hiện. Bấm liên tục khi hộp thoại đang mở => bỏ qua
 */
const useXacThucKhiHien = (tieuDe = 'Xác thực để hiện số tiền') => {
  const dangXacThucRef = useRef(false);

  return useCallback(async () => {
    if (dangXacThucRef.current) return false;
    dangXacThucRef.current = true;
    try {
      return (await xacThucThietBi(tieuDe)) !== 'cancel';
    } finally {
      dangXacThucRef.current = false;
    }
  }, [tieuDe]);
};

export default useXacThucKhiHien;
