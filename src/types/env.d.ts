// Khai báo biến trong .env.* để có gợi ý kiểu khi dùng process.env.XXX
// Thêm biến mới vào .env.example VÀ vào đây.
declare namespace NodeJS {
  interface ProcessEnv {
    SERVER_URL?: string;
    RESOURCE_URL?: string;
    SKIP_APP_LOCK?: string; // 'true' = bỏ qua khoá vân tay khi chạy dev
  }
}
