// Ít nhất 6 ký tự, có chữ hoa, chữ thường, ký tự đặc biệt
export const PASSWORD = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[#?!@$%^&*-]).{6,}$/;
export const PHONE = /^(0|\+84)\d{9}$/;
