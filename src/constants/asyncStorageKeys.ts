// Key lưu trong AsyncStorage (dữ liệu không nhạy cảm)
// Chế độ giao diện: light | dark | system. Lưu ở storage native (src/utils/themeModeStorage.ts),
// KHÔNG phải AsyncStorage; native đọc cùng key này (MainApplication.kt/ThemeModeModule.kt, SceneDelegate.swift)
export const THEME_MODE = 'luongket_theme_mode';
// Mặc định hiện số tiền lương (tab Công việc > Nơi làm việc): boolean, bật/tắt ở tab Tài khoản
export const HIEN_LUONG_MAC_DINH = 'luongket_hien_luong_mac_dinh';
// Vùng lương tối thiểu (1–4) để tính trần trợ cấp thất nghiệp (màn Bảo hiểm xã hội)
export const VUNG_LUONG = 'luongket_vung_luong';
// Giả định tăng lương đóng BHXH mỗi năm (%) khi ước tính lương hưu
export const TANG_LUONG_GIA_DINH = 'luongket_tang_luong_gia_dinh';
// Key các vấn đề đã đánh dấu "Đã kiểm tra, bỏ qua" ở màn Kiểm tra quyền lợi BHXH (string[])
export const VAN_DE_BHXH_DA_BO_QUA = 'luongket_van_de_bhxh_da_bo_qua';
// Thời điểm sao lưu dữ liệu gần nhất (ISO 8601), để nhắc sao lưu ở tab Tài khoản. Không đưa vào file sao lưu
export const LAN_SAO_LUU_GAN_NHAT = 'luongket_lan_sao_luu_gan_nhat';
// Thời gian rời app thì tự khoá lại (ms): 0 | 30000 | 300000. Cài trong máy, không đưa vào file sao lưu
export const THOI_GIAN_TU_KHOA = 'luongket_thoi_gian_tu_khoa';
// Che nội dung app ở danh sách app đang mở (boolean). Lưu ở storage native (src/utils/privacyScreen.ts),
// KHÔNG phải AsyncStorage; native đọc cùng key (PrivacyScreenModule.kt, SceneDelegate.swift)
export const CHE_NOI_DUNG = 'luongket_che_noi_dung';
// Phiên bản app đã mở xem màn Có gì mới gần nhất, khác bản đang dùng => hiện chấm "Mới". Không đưa vào file sao lưu
export const PHIEN_BAN_DA_XEM = 'luongket_phien_ban_da_xem';
// Danh mục đầu tư người dùng chọn hiện ở tab Đầu tư (TLoaiDauTu[]). Có trong file sao lưu
export const DANH_MUC_DAU_TU = 'luongket_danh_muc_dau_tu';
// Thứ tự danh mục đầu tư ở tab Đầu tư (TLoaiDauTu[], đủ mọi loại kể cả đang ẩn). Có trong file sao lưu
export const THU_TU_DANH_MUC_DAU_TU = 'luongket_thu_tu_danh_muc_dau_tu';
// Bố cục Trang chủ: { thuTu, an } (ETHE_TRANG_CHU[], thứ tự đủ mọi thẻ + thẻ đang ẩn). Có trong file sao lưu
export const TRANG_CHU = 'luongket_trang_chu';
// Ngày nhận lương hằng tháng: { ngay, cuoiTuan } (ICauHinhNgayLuong, ngay 0 = cuối tháng, null = chưa đặt). Có trong file sao lưu
export const NGAY_NHAN_LUONG = 'luongket_ngay_nhan_luong';
