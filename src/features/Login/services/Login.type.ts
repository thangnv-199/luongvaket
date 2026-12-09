// TODO: chỉnh theo API đăng nhập của backend
export interface ILoginPayload {
  tenDangNhap: string;
  matKhau: string;
  deviceId?: string;
  os?: string;
}

export interface ILoginResponse {
  accessToken: string;
  refreshToken: string;
}
