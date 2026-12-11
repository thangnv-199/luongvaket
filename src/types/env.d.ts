// Khai báo biến trong .env.* để có gợi ý kiểu khi dùng process.env.XXX
// Thêm biến mới vào .env.example VÀ vào đây.
declare namespace NodeJS {
  interface ProcessEnv {
    SKIP_APP_LOCK?: string; // 'true' = bỏ qua khoá vân tay khi chạy dev
    FEEDBACK_EMAIL?: string; // email nhận góp ý, trống = ẩn mục Góp ý (màn Thông tin ứng dụng)
  }
}
