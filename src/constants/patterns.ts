// Ít nhất 6 ký tự, có chữ hoa, chữ thường, ký tự đặc biệt
export const PASSWORD = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[#?!@$%^&*-]).{6,}$/;
export const PHONE = /^(0|\+84)\d{9}$/;
// Mã số thuế cá nhân: 10 số, hoặc 12 số (số định danh/CCCD dùng làm MST từ 01/07/2025)
export const MA_SO_THUE = /^(\d{10}|\d{12})$/;
// Số căn cước công dân / định danh cá nhân: 12 số
export const CCCD = /^\d{12}$/;
