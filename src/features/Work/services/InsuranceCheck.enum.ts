/** Mức độ của 1 vấn đề kiểm tra quyền lợi BHXH (thứ tự hiển thị theo thứ tự khai báo) */
export enum EMUC_DO_VAN_DE {
  CAN_XU_LY = 'can_xu_ly',
  NEN_KIEM_TRA = 'nen_kiem_tra',
  THONG_TIN = 'thong_tin',
}

export const MUC_DO_VAN_DE_LABEL: Record<EMUC_DO_VAN_DE, string> = {
  [EMUC_DO_VAN_DE.CAN_XU_LY]: 'Cần xử lý',
  [EMUC_DO_VAN_DE.NEN_KIEM_TRA]: 'Nên kiểm tra',
  [EMUC_DO_VAN_DE.THONG_TIN]: 'Thông tin',
};

/** Loại vấn đề */
export enum ELOAI_VAN_DE_BHXH {
  KHONG_DONG = 'khong_dong', // đi làm nhưng không đóng
  THU_VIEC = 'thu_viec', // khoảng trống đầu công việc, có thể là thử việc
  DUOI_TOI_THIEU = 'duoi_toi_thieu', // mức đóng < lương tối thiểu vùng
  CHUA_BAO_GIAM = 'chua_bao_giam', // đã nghỉ nhưng vẫn đang đóng
  DONG_THAP = 'dong_thap', // mức đóng < 70% lương gross ước tính
  THIEU_MUC_DONG = 'thieu_muc_dong', // tháng đã đóng chưa nhập mức đóng
  CHUA_CO_MA_SO = 'chua_co_ma_so',
  THE_BHYT = 'the_bhyt', // thẻ BHYT hết hạn / sắp hết hạn
}

/** Mức đóng dưới tỷ lệ này (%) so với lương gross ước tính => cảnh báo đóng thấp */
export const TY_LE_DONG_THAP_CANH_BAO = 70;

/** Khoảng trống đầu công việc tối đa (tháng) coi là có thể thử việc (luật không bắt đóng) */
export const SO_THANG_THU_VIEC_TOI_DA = 2;

/** Khoảng trống ngắn (tháng) ở các tháng gần đây: có thể VssID cập nhật chậm */
export const SO_THANG_CAP_NHAT_CHAM = 2;
