import { useMemo } from 'react';
import { useGetDanhSachNguoiPhuThuoc } from '../services';
import { thangHienTaiIso } from '../utils';
import { soNguoiPhuThuocTaiThang } from '../utils/dependent';

/**
 * @hook
 * @description Danh sách người phụ thuộc + số người được giảm trừ trong tháng hiện tại
 */
const useNguoiPhuThuoc = () => {
  const { data, isLoading } = useGetDanhSachNguoiPhuThuoc();
  const ds = useMemo(() => data ?? [], [data]);
  const soNguoiThangNay = useMemo(() => soNguoiPhuThuocTaiThang(ds, thangHienTaiIso()), [ds]);

  return { ds, soNguoiThangNay, isLoading };
};

export default useNguoiPhuThuoc;
