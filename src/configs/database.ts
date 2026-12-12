import { open, type DB, type Scalar } from '@op-engineering/op-sqlite';

/**
 * Database SQLite cục bộ (op-sqlite). Dữ liệu chỉ nằm trên máy: gỡ app là mất.
 *
 * Dùng trong services/<Feature>.api.ts thay cho axios, ví dụ:
 *   const rows = await queryRows<IGiaoDich>('SELECT * FROM giao_dich WHERE ngay >= ?', [tuNgay]);
 *   await db.execute('INSERT INTO giao_dich (soTien, ngay) VALUES (?, ?)', [soTien, ngay]);
 * rồi .query.ts/.mutation.ts (TanStack Query) giữ nguyên, sau khi ghi gọi invalidateQueries.
 */
export const db: DB = open({ name: 'luongket.sqlite' });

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
  // v1: Schema khởi tạo
  [
    // Thông tin cá nhân (tab Tài khoản). Chỉ có 1 dòng id = 1
    `CREATE TABLE thong_tin_ca_nhan (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      hoTen TEXT NOT NULL,
      bietDanh TEXT,
      ngaySinh TEXT,                 -- YYYY-MM-DD
      gioiTinh TEXT,                 -- EGIOI_TINH (nam | nu), dùng tính tuổi nghỉ hưu
      soDienThoai TEXT,
      email TEXT,
      diaChi TEXT,
      ngheNghiep TEXT,
      noiLamViec TEXT,
      maSoThue TEXT,
      soCccd TEXT,
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    // Nơi làm việc (tab Công việc). Mỗi dòng = 1 vị trí ở 1 công ty (thăng chức = thêm dòng cùng tên
    // công ty, giao diện tự gộp)
    `CREATE TABLE noi_lam_viec (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tenCongTy TEXT NOT NULL,
      chucDanh TEXT NOT NULL,
      hinhThuc TEXT,
      diaDiem TEXT,
      batDau TEXT NOT NULL,          -- YYYY-MM
      ketThuc TEXT,                  -- YYYY-MM, NULL = đang làm
      vungLuong INTEGER,             -- vùng lương tối thiểu 1–4, NULL = theo vùng chung (vungLuongAtom)
      moTa TEXT,
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_noi_lam_viec_bat_dau ON noi_lam_viec (batDau)',
    // Lịch sử lương thực nhận (net) của từng vị trí. Mỗi dòng áp dụng từ tuThang tới lần đổi lương
    // sau / tới khi nghỉ. Xoá vị trí => xoá lương trong cùng transaction (Work.api.ts)
    `CREATE TABLE muc_luong (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      noiLamViecId INTEGER NOT NULL REFERENCES noi_lam_viec(id),
      tuThang TEXT NOT NULL,         -- YYYY-MM
      soTien INTEGER NOT NULL,       -- VNĐ/tháng
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_muc_luong_noi_lam_viec ON muc_luong (noiLamViecId, tuThang)',
    // Thu nhập ngoài lương, số tiền thực nhận. Có noiLamViecId = thưởng/tháng 13... của vị trí đó
    // (xoá nơi làm việc => xoá kèm, Work.api.ts); NULL = thu nhập ngoài công ty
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
    // Mốc sự nghiệp tự thêm (chứng chỉ, khen thưởng, dự án...) cho Timeline sự nghiệp. noiLamViecId
    // tuỳ chọn (xoá nơi làm việc => set NULL, giữ mốc, Work.api.ts)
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
    // Bảo hiểm xã hội (tab Công việc): thông tin sổ/thẻ, chỉ có 1 dòng id = 1
    `CREATE TABLE bao_hiem_xa_hoi (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      maSoBhxh TEXT,
      noiKcbBanDau TEXT,
      hanTheBhyt TEXT,               -- YYYY-MM-DD
      ghiChu TEXT,
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    // Quá trình đóng BHXH: mỗi dòng = 1 giai đoạn đóng ở 1 đơn vị, liên kết tuỳ chọn tới
    // noi_lam_viec (xoá nơi làm việc => noiLamViecId = NULL, Work.api.ts)
    `CREATE TABLE qua_trinh_dong_bhxh (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      noiLamViecId INTEGER REFERENCES noi_lam_viec(id),
      donVi TEXT NOT NULL,
      batDau TEXT NOT NULL,          -- YYYY-MM
      ketThuc TEXT,                  -- YYYY-MM, NULL = đang đóng
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_qua_trinh_dong_bhxh_bat_dau ON qua_trinh_dong_bhxh (batDau)',
    // Mức lương đóng BHXH theo thời gian của 1 giai đoạn đóng (giống muc_luong). Xoá giai đoạn =>
    // xoá các mức trong cùng transaction (SocialInsurance.api.ts)
    `CREATE TABLE muc_dong_bhxh (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quaTrinhDongId INTEGER NOT NULL REFERENCES qua_trinh_dong_bhxh(id),
      tuThang TEXT NOT NULL,         -- YYYY-MM
      soTien INTEGER NOT NULL,       -- VNĐ/tháng
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_muc_dong_bhxh_qua_trinh ON muc_dong_bhxh (quaTrinhDongId, tuThang)',
    // Người phụ thuộc giảm trừ gia cảnh. Mỗi dòng = 1 người, giảm trừ từ tuThang tới denThang =>
    // số người phụ thuộc tính theo từng tháng
    `CREATE TABLE nguoi_phu_thuoc (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hoTen TEXT NOT NULL,
      quanHe TEXT NOT NULL,          -- EQUAN_HE_PHU_THUOC
      ngaySinh TEXT,                 -- YYYY-MM-DD
      maSoThue TEXT,
      tuThang TEXT NOT NULL,         -- YYYY-MM
      denThang TEXT,                 -- YYYY-MM, NULL = đang giảm trừ
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_nguoi_phu_thuoc_tu_thang ON nguoi_phu_thuoc (tuThang)',
    // Giao dịch mua/bán tài sản đầu tư (tab Đầu tư). Số đang giữ + giá vốn bình quân tính từ
    // toàn bộ giao dịch. Đơn vị gốc theo loại tài sản: vàng = chỉ
    `CREATE TABLE giao_dich_dau_tu (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      loaiTaiSan TEXT NOT NULL,      -- ELOAI_TAI_SAN (vang)
      maSanPham TEXT NOT NULL,       -- vàng: ELOAI_VANG (vang_mieng_sjc, nhan_9999...)
      loaiGiaoDich TEXT NOT NULL,    -- ELOAI_GIAO_DICH (mua | ban)
      soLuong REAL NOT NULL,         -- theo đơn vị gốc
      donGia INTEGER NOT NULL,       -- đồng / 1 đơn vị gốc
      phi INTEGER NOT NULL DEFAULT 0,
      ngay TEXT NOT NULL,            -- YYYY-MM-DD
      noiGiaoDich TEXT,
      ghiChu TEXT,
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      capNhatLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX idx_giao_dich_dau_tu_san_pham ON giao_dich_dau_tu (loaiTaiSan, maSanPham, ngay)',
    // Lịch sử giá tài sản (đơn vị gốc). Lấy giá mà không đổi => chỉ cập nhật denLuc của dòng cuối,
    // đổi => thêm dòng mới. Giá mới nhất = dòng có id lớn nhất của sản phẩm
    `CREATE TABLE gia_tai_san (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      loaiTaiSan TEXT NOT NULL,
      maSanPham TEXT NOT NULL,
      giaMuaVao INTEGER NOT NULL,    -- giá tiệm mua lại (định giá danh mục theo giá này)
      giaBanRa INTEGER,              -- giá tiệm bán ra (gợi ý khi nhập giao dịch mua)
      nguon TEXT NOT NULL,           -- ENGUON_GIA (pnj | tay)
      niemYetLuc TEXT,               -- ISO, giờ nguồn niêm yết (nhập tay: NULL)
      tuLuc TEXT NOT NULL,           -- ISO, lần đầu thấy giá này
      denLuc TEXT NOT NULL           -- ISO, lần gần nhất xác nhận giá này
    )`,
    'CREATE INDEX idx_gia_tai_san_san_pham ON gia_tai_san (loaiTaiSan, maSanPham, id)',
  ],
  // 2: danh mục tiền số. Giá, phí của giao dịch / lịch sử giá theo tiền tệ của loại tài sản (tiền số:
  // USDT, số thực) dù cột khai báo INTEGER (SQLite vẫn giữ số thực)
  [
    // Sản phẩm người dùng tự thêm ngoài danh sách có sẵn (tiền số: coin tìm trên CoinGecko)
    `CREATE TABLE san_pham_dau_tu (
      loaiTaiSan TEXT NOT NULL,
      ma TEXT NOT NULL,              -- maSanPham của giao dịch (tiền số: id CoinGecko)
      ten TEXT NOT NULL,
      tenNgan TEXT NOT NULL,         -- tiền số: ký hiệu (BTC)
      maNguon TEXT,                  -- mã ở nguồn giá tự động, NULL = nhập giá tay
      taoLuc TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (loaiTaiSan, ma)
    )`,
    // % thay đổi 24h theo nguồn (tiền số)
    'ALTER TABLE gia_tai_san ADD COLUMN phanTram24h REAL',
  ],
  // 3: nhập giao dịch từ file của sàn (Binance). Không dùng FOREIGN KEY (khôi phục sao lưu chèn lại
  // từng bảng): xoá giao dịch thì xoá lenh_da_nhap của giao dịch đó ở Investment.api.ts
  [
    // Mỗi lần nhập 1 file (để hoàn tác cả lần nhập)
    `CREATE TABLE lan_nhap_giao_dich (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nguon TEXT NOT NULL,           -- ENGUON_NHAP (binance)
      tenFile TEXT,
      soGiaoDich INTEGER NOT NULL,   -- số giao dịch đã thêm lúc nhập
      taoLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    // Lệnh của sàn đã nhập => giao dịch (nhiều lệnh gộp được vào 1 giao dịch): chống nhập trùng
    `CREATE TABLE lenh_da_nhap (
      maNgoai TEXT PRIMARY KEY,      -- '<nguon>:<mã lệnh ở sàn>'
      giaoDichId INTEGER NOT NULL,   -- giao_dich_dau_tu.id
      lanNhapId INTEGER NOT NULL     -- lan_nhap_giao_dich.id
    )`,
    'CREATE INDEX idx_lenh_da_nhap_giao_dich ON lenh_da_nhap (giaoDichId)',
    'CREATE INDEX idx_lenh_da_nhap_lan_nhap ON lenh_da_nhap (lanNhapId)',
  ],
  // 4: danh sách coin theo dõi (tab Giá tiền số), không cần có giao dịch
  [
    `CREATE TABLE coin_theo_doi (
      ma TEXT PRIMARY KEY,           -- id CoinGecko
      ten TEXT NOT NULL,
      tenNgan TEXT NOT NULL,         -- ký hiệu (BTC)
      thuTu INTEGER NOT NULL,        -- thứ tự người dùng xếp, nhỏ trước
      taoLuc TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ],
  // 5: bỏ biệt danh ở thông tin cá nhân (không còn dùng). Khôi phục sao lưu cũ chỉ chèn cột có ở bảng
  // đích nên vẫn đọc được
  ['ALTER TABLE thong_tin_ca_nhan DROP COLUMN bietDanh'],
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
