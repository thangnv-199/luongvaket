import {
  ELOAI_TAI_SAN,
  EMA_THE_GIOI,
  ENGUON_GIA,
  ETIEN_TE,
  ICauHinhDauTu,
} from './Investment.enum';

/** Loại bạc (maSanPham của giao dịch bạc) */
export enum ELOAI_BAC {
  PHU_QUY_999 = 'bac_phu_quy_999',
  MY_NGHE_PHU_QUY = 'dong_bac_my_nghe_phu_quy',
  BAC_999_KHAC = 'bac_999_thuong_hieu_khac',
  KHAC = 'bac_khac',
}

/** Mã dòng ở bảng giá Phú Quý (app tự đặt khi đọc trang, xem chuyenGiaPhuQuy) */
export enum EMA_PHU_QUY {
  PHU_QUY_999 = 'PQ_999', // bạc miếng / thỏi Phú Quý 999 (đ/lượng)
  MY_NGHE = 'PQ_MY_NGHE', // đồng bạc mỹ nghệ Phú Quý 999
  KHAC_999 = 'KHAC_999', // bạc 999 thương hiệu khác (Phú Quý chỉ có giá mua)
}

/** Bảng giá bạc Phú Quý (trang HTML công khai, không có API JSON) */
export const URL_GIA_BAC_PHU_QUY = 'https://giabac.phuquygroup.vn/';

/** 1 lượng = 37,5 g; 1 kg = 1000 / 37,5 lượng */
export const GRAM_MOI_LUONG = 37.5;
export const LUONG_MOI_KG = 1000 / GRAM_MOI_LUONG;

/** Bạc: lưu theo lượng (Phú Quý niêm yết theo lượng), so chênh lệch thế giới với bạc Phú Quý 999 */
export const CAU_HINH_BAC: ICauHinhDauTu = {
  loaiTaiSan: ELOAI_TAI_SAN.BAC,
  ten: 'Bạc',
  tenThuong: 'bạc',
  moTaNgan: 'Giá Phú Quý, tính theo lượng',
  icon: 'circle-multiple',
  tienTe: ETIEN_TE.VND,
  soLeSoLuong: 4,
  dsDonVi: [
    { ma: 'luong', nhan: 'lượng', heSo: 1 },
    { ma: 'kg', nhan: 'kg', heSo: LUONG_MOI_KG },
    { ma: 'gram', nhan: 'gram', heSo: 1 / GRAM_MOI_LUONG },
  ],
  donViPhu: { ma: 'kg', nhan: 'kg', heSo: LUONG_MOI_KG, nguong: LUONG_MOI_KG },
  goiYDonVi: '1 lượng = 37,5 gram, 1 kg ≈ 26,67 lượng',
  gramMoiDonViGoc: GRAM_MOI_LUONG,
  dsSanPham: [
    {
      ma: ELOAI_BAC.PHU_QUY_999,
      ten: 'Bạc miếng / thỏi Phú Quý 999',
      tenNgan: 'Bạc Phú Quý 999',
      maNguon: EMA_PHU_QUY.PHU_QUY_999,
    },
    {
      ma: ELOAI_BAC.MY_NGHE_PHU_QUY,
      ten: 'Đồng bạc mỹ nghệ Phú Quý 999',
      tenNgan: 'Bạc mỹ nghệ',
      maNguon: EMA_PHU_QUY.MY_NGHE,
    },
    {
      ma: ELOAI_BAC.BAC_999_KHAC,
      ten: 'Bạc 999 thương hiệu khác (miếng, thanh, thỏi)',
      tenNgan: 'Bạc 999 hiệu khác',
      maNguon: EMA_PHU_QUY.KHAC_999,
    },
    { ma: ELOAI_BAC.KHAC, ten: 'Bạc khác (tự nhập giá)', tenNgan: 'Bạc khác', maNguon: null },
  ],
  maSanPhamMacDinh: ELOAI_BAC.PHU_QUY_999,
  nguonGia: ENGUON_GIA.PHU_QUY,
  tenNguonGia: 'Phú Quý',
  maTheGioi: EMA_THE_GIOI.XAG_USD,
  tenTheGioi: 'Bạc thế giới (XAG)',
  maSoSanh: ELOAI_BAC.PHU_QUY_999,
  goiYNoiGiaoDich: 'VD: Phú Quý Trần Nhân Tông, Ancarat',
  goiYGhiChu: 'VD: Tích luỹ hằng tháng',
  ghiChuDinhGia:
    'Giá trị bạc đang giữ tính theo giá tiệm mua vào (số tiền nhận được nếu bán hôm nay), nên ngay sau khi mua thường lỗ khoảng chênh lệch giữa giá bán ra và mua vào.',
};
