import { open, type DB, type Scalar } from '@op-engineering/op-sqlite';

/**
 * Database SQLite cục bộ (op-sqlite). Dữ liệu chỉ nằm trên máy: gỡ app là mất.
 *
 * Dùng trong services/<Feature>.api.ts thay cho axios, ví dụ:
 *   const rows = await queryRows<IGiaoDich>('SELECT * FROM giao_dich WHERE ngay >= ?', [tuNgay]);
 *   await db.execute('INSERT INTO giao_dich (soTien, ngay) VALUES (?, ?)', [soTien, ngay]);
 * rồi .query.ts/.mutation.ts (TanStack Query) giữ nguyên, sau khi ghi gọi invalidateQueries.
 */
export const db: DB = open({ name: 'myappmylife.sqlite' });

/**
 * Migration: mỗi phần tử là 1 version, chạy theo thứ tự, CHỈ THÊM VÀO CUỐI, không sửa/xoá
 * phần tử đã phát hành (máy người dùng đã chạy rồi). Version hiện tại lưu ở PRAGMA user_version.
 * Thêm bảng/cột mới: thêm 1 phần tử mới, ví dụ:
 *   [
 *     `CREATE TABLE giao_dich (
 *        id INTEGER PRIMARY KEY AUTOINCREMENT,
 *        soTien INTEGER NOT NULL,
 *        ngay TEXT NOT NULL,          -- ISO 8601: 2026-12-09
 *        ghiChu TEXT,
 *        taoLuc TEXT NOT NULL DEFAULT (datetime('now'))
 *      )`,
 *     'CREATE INDEX idx_giao_dich_ngay ON giao_dich (ngay)',
 *   ],
 */
const MIGRATIONS: string[][] = [
  // v1: Thông tin cá nhân (tab Tài khoản). Chỉ có 1 dòng id = 1
  [
    `CREATE TABLE thong_tin_ca_nhan (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      hoTen TEXT NOT NULL,
      bietDanh TEXT,
      ngaySinh TEXT,
      gioiTinh TEXT,
      soDienThoai TEXT,
      email TEXT,
      diaChi TEXT,
      ngheNghiep TEXT,
      noiLamViec TEXT,
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ],
  // v2: Nơi làm việc (tab Công việc). Mỗi dòng = 1 vị trí ở 1 công ty (thăng chức = thêm dòng
  // cùng tên công ty, giao diện tự gộp)
  [
    `CREATE TABLE noi_lam_viec (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenCongTy TEXT NOT NULL,
      chucDanh TEXT NOT NULL,
      hinhThuc TEXT,
      diaDiem TEXT,
      batDau TEXT NOT NULL,          -- YYYY-MM
      ketThuc TEXT,                  -- YYYY-MM, NULL = đang làm
      moTa TEXT,
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_noi_lam_viec_bat_dau ON noi_lam_viec (batDau)',
  ],
  // v3: Lịch sử lương của từng vị trí (noi_lam_viec). Mỗi dòng áp dụng từ tuThang tới lần đổi
  // lương sau / tới khi nghỉ. Xoá vị trí => xoá lương trong cùng transaction (Work.api.ts)
  [
    `CREATE TABLE muc_luong (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      noiLamViecId INTEGER NOT NULL REFERENCES noi_lam_viec(id),
      tuThang TEXT NOT NULL,         -- YYYY-MM
      soTien INTEGER NOT NULL,       -- VNĐ/tháng
      loai TEXT NOT NULL,            -- gross | net
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_muc_luong_noi_lam_viec ON muc_luong (noiLamViecId, tuThang)',
  ],
  // v4: Bảo hiểm xã hội (tab Công việc). Thông tin sổ/thẻ chỉ có 1 dòng id = 1; quá trình đóng
  // mỗi dòng = 1 giai đoạn đóng ở 1 đơn vị, liên kết tuỳ chọn tới noi_lam_viec (xoá nơi làm việc
  // => noiLamViecId = NULL, Work.api.ts)
  [
    `CREATE TABLE bao_hiem_xa_hoi (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      maSoBhxh TEXT,
      noiKcbBanDau TEXT,
      hanTheBhyt TEXT,               -- YYYY-MM-DD
      ghiChu TEXT,
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE qua_trinh_dong_bhxh (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      noiLamViecId INTEGER REFERENCES noi_lam_viec(id),
      donVi TEXT NOT NULL,
      batDau TEXT NOT NULL,          -- YYYY-MM
      ketThuc TEXT,                  -- YYYY-MM, NULL = đang đóng
      mucLuongDong INTEGER,          -- VNĐ/tháng
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_qua_trinh_dong_bhxh_bat_dau ON qua_trinh_dong_bhxh (batDau)',
  ],
  // v5: 1 giai đoạn đóng BHXH có nhiều mức lương đóng theo thời gian (giống muc_luong). Chuyển
  // mucLuongDong cũ thành mức áp dụng từ tháng bắt đầu rồi bỏ cột. Xoá giai đoạn => xoá các mức
  // trong cùng transaction (SocialInsurance.api.ts)
  [
    `CREATE TABLE muc_dong_bhxh (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quaTrinhDongId INTEGER NOT NULL REFERENCES qua_trinh_dong_bhxh(id),
      tuThang TEXT NOT NULL,         -- YYYY-MM
      soTien INTEGER NOT NULL,       -- VNĐ/tháng
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_muc_dong_bhxh_qua_trinh ON muc_dong_bhxh (quaTrinhDongId, tuThang)',
    `INSERT INTO muc_dong_bhxh (quaTrinhDongId, tuThang, soTien)
     SELECT id, batDau, mucLuongDong FROM qua_trinh_dong_bhxh WHERE mucLuongDong IS NOT NULL`,
    'ALTER TABLE qua_trinh_dong_bhxh DROP COLUMN mucLuongDong',
  ],
  // v6: Bỏ chọn gross/net, mức lương luôn là lương thực nhận (net). Mức cũ nhập gross giữ nguyên số
  // tiền, coi như net
  ['ALTER TABLE muc_luong DROP COLUMN loai'],
  // v7: Thu nhập ngoài lương, số tiền thực nhận. Có noiLamViecId = thưởng/tháng 13... của vị trí đó
  // (xoá nơi làm việc => xoá kèm, Work.api.ts); NULL = thu nhập ngoài công ty
  [
    `CREATE TABLE thu_nhap_khac (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      thang TEXT NOT NULL,           -- YYYY-MM
      soTien INTEGER NOT NULL,       -- VNĐ
      loai TEXT NOT NULL,            -- EThuNhapKhac
      noiLamViecId INTEGER REFERENCES noi_lam_viec(id),
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_thu_nhap_khac_thang ON thu_nhap_khac (thang)',
  ],
  // v8: Bỏ giới tính "Khác" (chỉ còn Nam/Nữ, dùng để tính tuổi nghỉ hưu): đã chọn Khác => chưa chọn
  ["UPDATE thong_tin_ca_nhan SET gioiTinh = NULL WHERE gioiTinh = 'khac'"],
  // v9: Vùng lương tối thiểu (1–4) của từng nơi làm việc, kiểm tra mức đóng BHXH tối thiểu. NULL =
  // theo vùng chung (vungLuongAtom)
  ['ALTER TABLE noi_lam_viec ADD COLUMN vungLuong INTEGER'],
  // v10: Mốc sự nghiệp tự thêm (chứng chỉ, khen thưởng, dự án...) cho Timeline sự nghiệp.
  // noiLamViecId tuỳ chọn (xoá nơi làm việc => set NULL, giữ mốc, Work.api.ts)
  [
    `CREATE TABLE moc_su_nghiep (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      thang TEXT NOT NULL,           -- YYYY-MM
      tieuDe TEXT NOT NULL,
      loai TEXT NOT NULL,            -- ELOAI_MOC_TU_THEM
      noiLamViecId INTEGER REFERENCES noi_lam_viec(id),
      moTa TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_moc_su_nghiep_thang ON moc_su_nghiep (thang)',
  ],
];

/** Version dữ liệu hiện tại của app (= số migration), ghi vào file sao lưu */
export const PHIEN_BAN_DU_LIEU = MIGRATIONS.length;

/**
 * Chạy các migration chưa chạy. Gọi 1 lần khi mở app (src/Main.tsx), trước khi render.
 * Khôi phục sao lưu dùng lại trên DB tạm: chạy tới version của bản sao lưu, nạp dữ liệu, rồi chạy
 * tiếp tới version hiện tại (để dữ liệu cũ qua đủ các bước biến đổi như máy thật)
 */
export const migrateDatabase = (target: DB = db, denVersion = PHIEN_BAN_DU_LIEU) => {
  const currentVersion = Number(
    target.executeSync('PRAGMA user_version').rows[0]?.user_version ?? 0
  );

  MIGRATIONS.slice(currentVersion, denVersion).forEach((statements, index) => {
    const version = currentVersion + index + 1;
    target.executeSync('BEGIN TRANSACTION');
    try {
      statements.forEach((sql) => target.executeSync(sql));
      target.executeSync(`PRAGMA user_version = ${version}`);
      target.executeSync('COMMIT');
    } catch (error) {
      target.executeSync('ROLLBACK');
      throw new Error(`Migration database version ${version} lỗi: ${String(error)}`);
    }
  });
};

/** SELECT trả về mảng object có kiểu */
export const queryRows = async <T>(sql: string, params?: Scalar[]): Promise<T[]> => {
  const result = await db.execute(sql, params);
  return result.rows as T[];
};
