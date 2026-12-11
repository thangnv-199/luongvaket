import { useQueries } from '@tanstack/react-query';
import { useAtom } from 'jotai';
import { useEffect } from 'react';
import {
  danhMucDaChonAtom,
  DS_LOAI_DAU_TU,
  getDanhSachGiaoDich,
  getDanhSachGiaoDichKey,
  thuTuDanhMucAtom,
  TLoaiDauTu,
} from '../services';

/**
 * @hook
 * @description Danh mục hiện ở tab Đầu tư = danh mục người dùng chọn + danh mục đang có giao dịch
 * (tự thêm vào lựa chọn, để dữ liệu cũ / khôi phục luôn hiện và không biến mất khi xoá hết giao
 * dịch). Danh mục có giao dịch không bỏ chọn được. daTai = false khi chưa đọc xong lựa chọn/giao dịch.
 * thuTu: mọi loại theo thứ tự người dùng xếp (dsHien, dsCoGiaoDich cũng theo thứ tự này)
 */
export default function useDanhMucHienThi() {
  const [daChon, setDaChon] = useAtom(danhMucDaChonAtom);
  const [thuTu, setThuTu] = useAtom(thuTuDanhMucAtom);
  // Cùng query key với useGetDanhSachGiaoDich => dùng chung cache, thêm/xoá giao dịch tự cập nhật
  const dsQuery = useQueries({
    queries: DS_LOAI_DAU_TU.map((loai) => ({
      queryKey: [getDanhSachGiaoDichKey, loai],
      queryFn: () => getDanhSachGiaoDich(loai),
    })),
  });

  const soGiaoDich = Object.fromEntries(
    DS_LOAI_DAU_TU.map((loai, index) => [loai, dsQuery[index].data?.length ?? 0])
  ) as Record<TLoaiDauTu, number>;
  const daTai = daChon !== undefined && dsQuery.every((query) => !query.isLoading);
  const dsCoGiaoDich = thuTu.filter((loai) => soGiaoDich[loai] > 0);
  const dsHien = thuTu.filter((loai) => daChon?.includes(loai) || soGiaoDich[loai] > 0);

  // Danh mục có giao dịch mà chưa nằm trong lựa chọn => lưu vào lựa chọn
  const thieu = daChon ? dsCoGiaoDich.filter((loai) => !daChon.includes(loai)).join(',') : '';
  useEffect(() => {
    if (thieu && daChon) setDaChon([...daChon, ...(thieu.split(',') as TLoaiDauTu[])]);
  }, [thieu, daChon, setDaChon]);

  /** Bật/tắt 1 danh mục. Tắt danh mục đang có giao dịch => bỏ qua, trả về false */
  const batTat = (loai: TLoaiDauTu, bat: boolean) => {
    if (!bat && soGiaoDich[loai] > 0) return false;
    const hienTai = daChon ?? [];
    setDaChon(bat ? [...hienTai, loai] : hienTai.filter((item) => item !== loai));
    return true;
  };

  /** Đổi chỗ 1 danh mục với danh mục liền trên (huong -1) / liền dưới (huong 1) */
  const doiViTri = (loai: TLoaiDauTu, huong: -1 | 1) => {
    const viTri = thuTu.indexOf(loai);
    const viTriMoi = viTri + huong;
    if (viTri < 0 || viTriMoi < 0 || viTriMoi >= thuTu.length) return;
    const moi = [...thuTu];
    [moi[viTri], moi[viTriMoi]] = [moi[viTriMoi], moi[viTri]];
    setThuTu(moi);
  };

  return { thuTu, dsHien, dsCoGiaoDich, soGiaoDich, daTai, batTat, doiViTri };
}
