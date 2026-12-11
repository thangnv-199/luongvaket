import {
  NavigationProp,
  NavigationState,
  RouteConfig,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { StackNavigationOptions } from '@react-navigation/stack';
import { IExample } from 'src/features/Example/services';
import type { IGoiYQuaTrinhDong } from 'src/features/Work/services/SocialInsurance.type';
import type { ELOAI_GIAO_DICH, TLoaiDauTu } from 'src/features/Investment/services/Investment.enum';

/**
 * Danh sách màn hình + params. Thêm màn hình mới:
 * 1. Thêm tên vào SCREENS_NAME (src/constants/screenName.ts)
 * 2. Thêm params vào đây (undefined nếu không có params), kèm comment tên màn hình
 * 3. Khai báo trong mảng RootScreenConfig[] tương ứng (src/screens/*Screen.tsx)
 */
export type RootStackParamList = {
  HomeBottomTabs: undefined; //Tab chính
  Home: undefined; //Trang chủ (tab)
  Investment: undefined; //Đầu tư (tab)
  Work: undefined; //Công việc (tab)
  Account: undefined; //Hồ sơ (tab)
  PersonalInfo: undefined; //Thông tin cá nhân
  BackupRestore: undefined; //Sao lưu & khôi phục dữ liệu
  DataManagement: undefined; //Quản lý dữ liệu & thông tin app
  WorkplaceList: undefined; //Nơi làm việc
  WorkplaceForm: { noiLamViecId?: number } | undefined; //Thêm (không có id) / sửa nơi làm việc
  SalaryForm: { noiLamViecId: number; mucLuongId?: number }; //Thêm (không có mucLuongId) / sửa mức lương
  SocialInsurance: { tab?: 'tongQuan' | 'kiemTra' } | undefined; //Bảo hiểm xã hội, tab mở sẵn (mặc định Tổng quan)
  SocialInsuranceInfoForm: undefined; //Sửa thông tin sổ BHXH / thẻ BHYT
  //Thêm (không có quaTrinhDongId, goiY = điền sẵn từ nơi làm việc) / sửa quá trình đóng BHXH
  SocialInsurancePeriodForm: { quaTrinhDongId?: number; goiY?: IGoiYQuaTrinhDong } | undefined;
  SocialInsuranceLevelForm: { quaTrinhDongId: number; mucDongId?: number }; //Thêm (không có mucDongId) / sửa mức lương đóng BHXH
  IncomeStatistics: undefined; //Thống kê thu nhập
  //Thêm (không có thuNhapKhacId) / sửa thu nhập ngoài lương. Thêm: noiLamViecId => thưởng/khác của
  //vị trí đó, không có => thu nhập ngoài công ty; thang = gợi ý tháng nhận (YYYY-MM)
  OtherIncomeForm: { thuNhapKhacId?: number; noiLamViecId?: number; thang?: string } | undefined;
  PensionEstimate: undefined; //Ước tính lương hưu
  CareerMilestoneForm: { mocId?: number } | undefined; //Thêm (không có id) / sửa mốc sự nghiệp tự thêm
  SalaryCalculator: { gross?: number } | undefined; //Tính lương Gross <=> Net (gross = điền sẵn)
  DependentList: undefined; //Người phụ thuộc (giảm trừ gia cảnh)
  DependentForm: { nguoiPhuThuocId?: number } | undefined; //Thêm (không có id) / sửa người phụ thuộc
  HelpCenter: undefined; //Trợ giúp (câu hỏi thường gặp)
  Changelog: undefined; //Có gì mới
  AppInfo: undefined; //Thông tin ứng dụng
  DataSources: undefined; //Nguồn dữ liệu
  PrivacyInfo: undefined; //Quyền riêng tư
  AssetPortfolio: { loaiTaiSan: TLoaiDauTu }; //Danh mục vàng / bạc
  //Thêm (không có giaoDichId, maSanPham/loaiGiaoDich = chọn sẵn) / sửa giao dịch mua/bán vàng, bạc
  AssetTransactionForm: {
    loaiTaiSan: TLoaiDauTu;
    giaoDichId?: number;
    maSanPham?: string;
    loaiGiaoDich?: ELOAI_GIAO_DICH;
  };
  AssetPriceForm: { loaiTaiSan: TLoaiDauTu; maSanPham: string }; //Nhập giá tay cho 1 sản phẩm
  CoinSearch: { tuForm?: boolean } | undefined; //Tìm coin (tuForm: thêm xong quay về form giao dịch)

  //Ví dụ - xoá khi đã có feature thật
  ExampleList: undefined; //Danh sách ví dụ
  ExampleDetail: { exampleId: IExample['id'] }; //Chi tiết ví dụ
  ExampleCreate: undefined; //Tạo mới ví dụ
};

//Dùng cho hook useNavigation
export type NavigationPropsHook = NavigationProp<RootStackParamList>;

export type RootScreenConfig = RouteConfig<
  RootStackParamList,
  keyof RootStackParamList,
  NavigationState<RootStackParamList>,
  StackNavigationOptions,
  any,
  any
>;

//Kiểu tham số của options: ({ navigation, route }: ScreenOptions) => ({...})
export type ScreenOptions = {
  navigation: ReturnType<typeof useAppNavigation>;
  route: RouteProp<RootStackParamList>;
};

export const useAppNavigation = () => useNavigation<NavigationPropsHook>();

//const { params } = useAppRoute<'ExampleDetail'>();
export const useAppRoute = <T extends keyof RootStackParamList>() =>
  useRoute<RouteProp<RootStackParamList, T>>();
