/** Định dạng file sao lưu (.luongket, nội dung JSON) */
export const DINH_DANG_SAO_LUU = 'luongket-backup';
/**
 * Phiên bản định dạng cao nhất app đọc được. 1: sao lưu toàn bộ; 2: sao lưu một phần (thongTin.dsNhom),
 * khôi phục chỉ thay các nhóm đó. Bản toàn bộ vẫn ghi 1 để app cũ đọc được; bản một phần ghi 2 để
 * app cũ từ chối (báo "phiên bản mới hơn") thay vì xoá trắng dữ liệu không có trong file
 */
export const PHIEN_BAN_DINH_DANG = 2;
export const PHIEN_BAN_DINH_DANG_TOAN_BO = 1;
export const DUOI_FILE_SAO_LUU = 'luongket';

/**
 * Tham số scrypt tạo khoá AES-256 từ mật khẩu (lưu trong file để đổi sau vẫn đọc được bản cũ).
 * N = 2^15 (~32 MB, vài giây trên điện thoại): đủ chậm để dò mật khẩu tốn kém
 */
export const SCRYPT_MAC_DINH = { N: 2 ** 15, r: 8, p: 1 };
export const MAT_KHAU_TOI_THIEU = 6;

/** Quá số ngày này chưa sao lưu (đã có dữ liệu) => nhắc */
export const SO_NGAY_NHAC_SAO_LUU = 30;

/** Nhãn bảng khi xem trước nội dung file. Bảng không có ở đây => hiện tên bảng */
export const NHAN_BANG: Record<string, string> = {
  thong_tin_ca_nhan: 'Thông tin cá nhân',
  noi_lam_viec: 'Nơi làm việc',
  muc_luong: 'Mức lương',
  thu_nhap_khac: 'Thu nhập khác',
  moc_su_nghiep: 'Mốc sự nghiệp',
  nguoi_phu_thuoc: 'Người phụ thuộc',
  bao_hiem_xa_hoi: 'Sổ BHXH / thẻ BHYT',
  qua_trinh_dong_bhxh: 'Quá trình đóng BHXH',
  muc_dong_bhxh: 'Mức đóng BHXH',
  giao_dich_dau_tu: 'Giao dịch đầu tư (vàng, bạc, tiền số)',
  gia_tai_san: 'Lịch sử giá vàng, bạc, tiền số, tỷ giá',
  san_pham_dau_tu: 'Coin tự thêm',
  lan_nhap_giao_dich: 'Lần nhập giao dịch từ sàn',
  lenh_da_nhap: 'Lệnh sàn đã nhập',
  coin_theo_doi: 'Coin theo dõi',
};

/** Bảng có dữ liệu do người dùng nhập (để biết đã có gì cần sao lưu chưa) */
export const BANG_DU_LIEU_CHINH = [
  'noi_lam_viec',
  'thu_nhap_khac',
  'moc_su_nghiep',
  'nguoi_phu_thuoc',
  'qua_trinh_dong_bhxh',
  'giao_dich_dau_tu',
];

/** Mã lỗi khi đọc file sao lưu */
export enum ELOI_SAO_LUU {
  KHONG_HOP_LE = 'khong_hop_le',
  MOI_HON = 'moi_hon', // tạo từ phiên bản app mới hơn
  CAN_MAT_KHAU = 'can_mat_khau',
  SAI_MAT_KHAU = 'sai_mat_khau',
}

export const LOI_SAO_LUU_LABEL: Record<ELOI_SAO_LUU, string> = {
  [ELOI_SAO_LUU.KHONG_HOP_LE]: 'File không phải bản sao lưu Lương & Két hoặc đã bị hỏng',
  [ELOI_SAO_LUU.MOI_HON]: 'File được tạo từ phiên bản app mới hơn. Hãy cập nhật app rồi thử lại',
  [ELOI_SAO_LUU.CAN_MAT_KHAU]: 'File được bảo vệ bằng mật khẩu',
  [ELOI_SAO_LUU.SAI_MAT_KHAU]: 'Sai mật khẩu',
};
