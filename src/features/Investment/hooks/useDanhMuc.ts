import { useMemo } from 'react';
import { ELOAI_GIAO_DICH, TLoaiDauTu, useGetDanhSachGiaoDich } from '../services';
import { dinhGiaNamGiu, lamTronSoLuong, tinhNamGiu, tongDanhMuc } from '../utils/common';
import useCauHinh from './useCauHinh';
import useGiaTaiSan from './useGiaTaiSan';

/**
 * @hook
 * @description Danh mục 1 loại tài sản: giao dịch (SQLite) + giá => nắm giữ từng sản phẩm (giá vốn
 * bình quân, giá trị, lãi/lỗ theo giá mua vào) và tổng danh mục. Kèm trạng thái giá của useGiaTaiSan
 * (layGia = false => không gọi nguồn giá, dùng giá đã lưu)
 */
const useDanhMuc = (loaiTaiSan: TLoaiDauTu, layGia = true) => {
  const cauHinh = useCauHinh(loaiTaiSan);
  const { data, isLoading: dangTaiGiaoDich } = useGetDanhSachGiaoDich({ params: loaiTaiSan });
  const gia = useGiaTaiSan(loaiTaiSan, layGia);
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
    () =>
      dsNamGiu
        .filter((item) => item.soLuong > 0)
        // Chưa có giá => tạm lấy vốn làm giá trị (như tongDanhMuc)
        .sort((a, b) => (b.giaTri ?? b.tongVon) - (a.giaTri ?? a.tongVon)),
    [dsNamGiu]
  );

  return {
    ...gia,
    cauHinh,
    dsGiaoDich,
    /** Sản phẩm đang giữ (soLuong > 0), giá trị đang giữ giảm dần */
    dsDangGiu,
    dsNamGiu,
    tong,
    /** Tổng số lượng đang giữ (đơn vị gốc). Tiền số không cộng được giữa các coin => 0 */
    tongSoLuong: cauHinh.donViTheoSanPham
      ? 0
      : lamTronSoLuong(dsDangGiu.reduce((sum, item) => sum + item.soLuong, 0)),
    /** Số lần tích luỹ = số giao dịch mua (kể cả sản phẩm đã bán hết) */
    soLanMua: dsGiaoDich.filter((item) => item.loaiGiaoDich === ELOAI_GIAO_DICH.MUA).length,
    isLoading: dangTaiGiaoDich || gia.isLoading,
  };
};

export default useDanhMuc;

/** 1 sản phẩm đã định giá (phần tử dsNamGiu / dsDangGiu) */
export type INamGiuDinhGia = ReturnType<typeof useDanhMuc>['dsNamGiu'][number];
