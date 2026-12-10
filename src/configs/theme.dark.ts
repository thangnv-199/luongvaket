// Bảng màu chế độ tối: CÙNG tên biến với theme.light.ts (theme.ts kiểm tra đủ key).
// Màu dùng chung 2 chế độ: theme.common.ts
// Đổi màu thì sửa cả token Tailwind (dark) ở src/components/ui/gluestack-ui-provider/config.ts.
export const PRIMARY = '#F5B400';
export const PRIMARY_FOREGROUND = '#141311'; // chữ/spinner trên nền PRIMARY (nút chính)
export const SUCCESS = '#30D158';
export const WARNING = '#FF7A45'; // = ORANGE: một màu cam cho mọi lưu ý, tách khỏi vàng chủ đạo và đỏ ERROR
export const ERROR = '#FF453A';
export const INFO = '#3AA0F0';

export const BACKGROUND_PRIMARY = '#141311';
export const BACKGROUND_SECONDARY = '#1F1D1A';
export const BACKGROUND_DISABLED = '#2E2B27';

export const TEXT_PRIMARY = '#EEECE8';
export const TEXT_SECONDARY = '#B3AEA6';
export const TEXT_TERNARY = '#8A847C';
export const TEXT_PLACEHOLDER = '#EBEBF54D';
export const TEXT_ERROR = '#FF453A';
export const TEXT_DISABLED = '#65605A';
export const TEXT_ON_STATUS = '#141311'; // chữ trên nền màu trạng thái: nền cam/đỏ tối sáng nên dùng chữ tối

// Nhóm trung tính xám ấm (hợp màu chủ đạo vàng)
export const GRAY_1 = '#EDEAE4'; // tiêu đề, chữ đậm
export const GRAY_2 = '#99958D'; // icon/label tab chưa chọn
export const GRAY_3 = '#77736C'; // chữ phụ nhạt
export const PRIMARY_SOFT = '#2E2610'; // nền nhạt theo màu chủ đạo
export const LINER = '#3A3630'; // viền card
export const SUCCESS_GREEN = '#5BC95E'; // màu điểm nhấn icon tab đang chọn
export const LIGHT_GRAY = '#22201C'; // nền tab lọc chưa chọn
export const ORANGE = '#FF7A45'; // cam đỏ: lưu ý/cảnh báo nhẹ, tách khỏi màu chủ đạo vàng

export const ICON_PRIMARY = TEXT_PRIMARY;
export const ICON_SECONDARY = TEXT_SECONDARY;

export const BORDER_PRIMARY = '#2E2B27';
export const BORDER_SECONDARY = '#45413B';
