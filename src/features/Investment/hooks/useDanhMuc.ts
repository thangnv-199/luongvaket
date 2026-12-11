import { useMemo } from 'react';
import { CAU_HINH_DAU_TU, ELOAI_GIAO_DICH, TLoaiDauTu, useGetDanhSachGiaoDich } from '../services';
import { dinhGiaNamGiu, lamTronSoLuong, tinhNamGiu, tongDanhMuc } from '../utils/common';
import useGiaTaiSan from './useGiaTaiSan';

/**
 * @hook
 * @description Danh mục 1 loại tài sản: giao dịch (SQLite) + giá => nắm giữ từng sản phẩm (giá vốn
 * bình quân, giá trị, lãi/lỗ theo giá mua vào) và tổng danh mục. Kèm trạng thái giá của useGiaTaiSan
 */
const useDanhMuc = (loaiTaiSan: TLoaiDauTu) => {
  const cauHinh = CAU_HINH_DAU_TU[loaiTaiSan];
  const { data, isLoading: dangTaiGiaoDich } = useGetDanhSachGiaoDich({ params: loaiTaiSan });
  const gia = useGiaTaiSan(loaiTaiSan);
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

  const dsDangGiu = useMemo(
    () => dsNamGiu.filter((item) => item.soLuong > 0).sort((a, b) => b.tongVon - a.tongVon),
    [dsNamGiu]
  );

  return {
    ...gia,
    cauHinh,
    dsGiaoDich,
    /** Sản phẩm đang giữ (soLuong > 0), nhiều vốn trước */
    dsDangGiu,
    dsNamGiu,
    tong,
    /** Tổng số lượng đang giữ (đơn vị gốc) */
    tongSoLuong: lamTronSoLuong(dsDangGiu.reduce((sum, item) => sum + item.soLuong, 0)),
    /** Số lần tích luỹ = số giao dịch mua (kể cả sản phẩm đã bán hết) */
    soLanMua: dsGiaoDich.filter((item) => item.loaiGiaoDich === ELOAI_GIAO_DICH.MUA).length,
    isLoading: dangTaiGiaoDich || gia.isLoading,
  };
};

export default useDanhMuc;

/** 1 sản phẩm đã định giá (phần tử dsNamGiu / dsDangGiu) */
export type INamGiuDinhGia = ReturnType<typeof useDanhMuc>['dsNamGiu'][number];
