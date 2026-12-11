import { useMemo } from 'react';
import { useGetDanhSachGiaoDich } from '../services';
import { dinhGiaNamGiu, tinhNamGiu, tongDanhMuc } from '../utils/gold';
import useGiaVang from './useGiaVang';

/**
 * @hook
 * @description Danh mục vàng: giao dịch (SQLite) + giá => nắm giữ từng loại vàng (giá vốn bình quân,
 * giá trị, lãi/lỗ theo giá mua vào) và tổng danh mục. Kèm trạng thái giá của useGiaVang
 */
const useDanhMucVang = () => {
  const { data, isLoading: dangTaiGiaoDich } = useGetDanhSachGiaoDich();
  const gia = useGiaVang();
  const dsGiaoDich = useMemo(() => data ?? [], [data]);

  const { dsNamGiu, tong } = useMemo(() => {
    const namGiu = tinhNamGiu(dsGiaoDich).map((item) => ({
      ...item,
      gia: gia.giaTheoMa[item.maSanPham] ?? null,
      ...dinhGiaNamGiu(item, gia.layGiaMuaVao(item.maSanPham)),
    }));
    return {
      dsNamGiu: namGiu,
      tong: tongDanhMuc(namGiu, gia.layGiaMuaVao),
    };
  }, [dsGiaoDich, gia.giaTheoMa, gia.layGiaMuaVao]);

  return {
    ...gia,
    dsGiaoDich,
    /** Loại vàng đang giữ (soLuong > 0), nhiều vốn trước */
    dsDangGiu: dsNamGiu.filter((item) => item.soLuong > 0).sort((a, b) => b.tongVon - a.tongVon),
    dsNamGiu,
    tong,
    isLoading: dangTaiGiaoDich || gia.isLoading,
  };
};

export default useDanhMucVang;

/** 1 loại vàng đã định giá (phần tử dsNamGiu / dsDangGiu) */
export type IVangNamGiu = ReturnType<typeof useDanhMucVang>['dsNamGiu'][number];
