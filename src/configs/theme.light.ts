// TODO: Thay bảng màu theo design của dự án. Không hard-code màu trong component,
// luôn lấy từ đây (theme.colors.XXX trong JSX, props.theme.XXX trong styled-components).
// Màu chế độ sáng; CÙNG tên biến với theme.dark.ts. Màu dùng chung 2 chế độ: theme.common.ts
export const PRIMARY = '#B87D00'; // vàng nghệ đậm: đủ tương phản làm chữ/icon trên nền trắng
export const PRIMARY_FOREGROUND = '#202426'; // chữ/spinner trên nền PRIMARY (nút chính)
export const SUCCESS = '#34C759';
export const WARNING = '#C8460F'; // = ORANGE: một màu cam cho mọi lưu ý, tách khỏi vàng chủ đạo và đỏ ERROR
export const ERROR = '#E63232';
export const INFO = '#178FE2';

export const BACKGROUND_PRIMARY = '#FFFFFF';
export const BACKGROUND_SECONDARY = '#F2F2F2';
export const BACKGROUND_DISABLED = '#E7E7E7';

export const TEXT_PRIMARY = '#202426';
export const TEXT_SECONDARY = '#636767';
export const TEXT_TERNARY = '#979899';
export const TEXT_PLACEHOLDER = '#3C3C4330';
export const TEXT_ERROR = '#FF3B30';
export const TEXT_DISABLED = '#A4A5A6';
export const TEXT_ON_STATUS = '#FFFFFF'; // chữ trên nền màu trạng thái (WARNING/ERROR) như badge

// Nhóm trung tính xám ấm (hợp màu chủ đạo vàng)
export const GRAY_1 = '#2B2A27'; // tiêu đề, chữ đậm
export const GRAY_2 = '#7D7A73'; // icon/label tab chưa chọn
export const GRAY_3 = '#A8A59E'; // chữ phụ nhạt
export const PRIMARY_SOFT = '#FFF4D6'; // nền nhạt theo màu chủ đạo
export const LINER = '#E6E1D6'; // viền card
export const SUCCESS_GREEN = '#46B649'; // màu điểm nhấn icon tab đang chọn
export const LIGHT_GRAY = '#F5F5F5'; // Figma: --light-gray (nền tab lọc chưa chọn)
export const ORANGE = '#C8460F'; // cam đỏ: lưu ý/cảnh báo nhẹ, tách khỏi màu chủ đạo vàng

export const ICON_PRIMARY = TEXT_PRIMARY;
export const ICON_SECONDARY = TEXT_SECONDARY;

export const BORDER_PRIMARY = '#E7E7E7';
export const BORDER_SECONDARY = '#BCBEBE';
