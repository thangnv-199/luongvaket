/**
 * Enum dùng chung toàn app. Quy ước: tên E<TEN_ENUM>, giá trị có thể đặt tên tiếng Việt không dấu.
 * Enum chỉ dùng trong 1 feature thì đặt ở features/<Feature>/services/<Feature>.enum.ts
 */

/**
 * @enum
 * @description Vai trò người dùng
 */
export enum EROLES {
  USER = 'user',
  ADMIN = 'admin',
}
