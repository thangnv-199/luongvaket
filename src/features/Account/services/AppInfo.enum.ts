import { IMucRiengTu, INhomNguonDuLieu } from './AppInfo.type';

/** Email nhận góp ý (FEEDBACK_EMAIL trong .env.*), trống => ẩn mục Góp ý & báo lỗi */
export const EMAIL_GOP_Y = process.env.FEEDBACK_EMAIL?.trim() ?? '';

/**
 * Nguồn số liệu của app (màn Nguồn dữ liệu). Thêm nguồn giá mới hoặc đổi căn cứ tính lương, bảo
 * hiểm, thuế => sửa ở đây
 */
export const NGUON_DU_LIEU: INhomNguonDuLieu[] = [
  {
    tieuDe: 'Giá và tỷ giá',
    icon: 'trending-up-outline',
    ds: [
      { ten: 'PNJ', moTa: 'Giá vàng mua vào, bán ra khu vực TP.HCM' },
      { ten: 'Phú Quý', moTa: 'Giá bạc mua vào, bán ra (giabac.phuquygroup.vn)' },
      {
        ten: 'CoinGecko',
        moTa: 'Giá tiền số theo USD (coi như USDT), % thay đổi 24 giờ, biểu đồ giá và thông tin thị trường của từng coin',
      },
      { ten: 'Gold API', moTa: 'Giá vàng (XAU), bạc (XAG) thế giới theo USD/ounce' },
      { ten: 'Vietcombank', moTa: 'Tỷ giá USD để quy đổi giá thế giới' },
    ],
  },
  {
    tieuDe: 'Lương, bảo hiểm, thuế',
    icon: 'document-text-outline',
    ds: [
      { ten: 'Luật Thuế TNCN 2025', moTa: 'Biểu thuế 5 bậc với tiền lương từ kỳ tính thuế 2026' },
      {
        ten: 'NQ 954/2020, NQ 110/2025 của UBTVQH',
        moTa: 'Mức giảm trừ gia cảnh cho bản thân và người phụ thuộc',
      },
      {
        ten: 'Luật BHXH 2024 và các luật trước',
        moTa: 'Tỷ lệ đóng, lương hưu, BHXH một lần',
      },
      { ten: 'Luật Việc làm 2025', moTa: 'Điều kiện, mức và số tháng hưởng trợ cấp thất nghiệp' },
      {
        ten: 'NĐ 293/2025 và các nghị định trước',
        moTa: 'Lương tối thiểu vùng qua từng thời kỳ',
      },
      { ten: 'Bộ luật Lao động 2019, NĐ 135/2020', moTa: 'Tuổi nghỉ hưu' },
      { ten: 'NĐ 158/2025', moTa: 'Hệ số trượt giá khi tính lương hưu, BHXH một lần' },
    ],
  },
];

/** Các ý chính về quyền riêng tư (màn Quyền riêng tư) */
export const QUYEN_RIENG_TU: IMucRiengTu[] = [
  {
    icon: 'phone-portrait-outline',
    tieuDe: 'Dữ liệu chỉ nằm trên máy này',
    noiDung:
      'Mọi thông tin bạn nhập (lương, bảo hiểm, giao dịch đầu tư...) được lưu trong bộ nhớ của máy. App không có tài khoản, không có máy chủ riêng và không gửi dữ liệu của bạn đi đâu.',
  },
  {
    icon: 'globe-outline',
    tieuDe: 'Kết nối mạng chỉ để lấy giá',
    noiDung:
      'App chỉ dùng mạng để lấy giá vàng, bạc, tiền số và tỷ giá từ các nguồn công khai, cùng với tìm coin, xem chi tiết coin và giá coin theo dõi trên CoinGecko (chỉ gửi tên / ký hiệu / mã coin, nội dung file từ sàn đọc trên máy). Các yêu cầu này không kèm dữ liệu cá nhân. Không dùng mạng thì mọi tính năng khác vẫn chạy bình thường.',
  },
  {
    icon: 'eye-off-outline',
    tieuDe: 'Không quảng cáo, không theo dõi',
    noiDung: 'App không chứa quảng cáo và không dùng công cụ thống kê hay theo dõi hành vi.',
  },
  {
    icon: 'finger-print-outline',
    tieuDe: 'Bảo vệ khi người khác cầm máy',
    noiDung:
      'Bạn có thể bật khoá bằng vân tay, che nội dung khi chuyển app và ẩn số tiền ở tab Tài khoản.',
  },
  {
    icon: 'cloud-upload-outline',
    tieuDe: 'Sao lưu do bạn giữ',
    noiDung:
      'File sao lưu được lưu ở nơi bạn chọn, có thể đặt mật khẩu (mã hoá AES-256). Gỡ app hoặc đổi máy mà không có file sao lưu thì dữ liệu sẽ mất.',
  },
];
