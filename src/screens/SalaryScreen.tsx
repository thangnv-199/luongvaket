import { RootScreenConfig, ScreenOptions } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import ToggleSalaryButton from 'src/features/Salary/components/ToggleSalaryButton';
import CareerMilestoneForm from 'src/features/Salary/screens/CareerMilestoneForm';
import DependentForm from 'src/features/Salary/screens/DependentForm';
import DependentList from 'src/features/Salary/screens/DependentList';
import IncomeStatistics from 'src/features/Salary/screens/IncomeStatistics';
import OtherIncomeForm from 'src/features/Salary/screens/OtherIncomeForm';
import PensionEstimate from 'src/features/Salary/screens/PensionEstimate';
import SalaryCalculator from 'src/features/Salary/screens/SalaryCalculator';
import SalaryForm from 'src/features/Salary/screens/SalaryForm';
import SocialInsurance from 'src/features/Salary/screens/SocialInsurance';
import SocialInsuranceLevelForm from 'src/features/Salary/screens/SocialInsuranceLevelForm';
import SocialInsuranceInfoForm from 'src/features/Salary/screens/SocialInsuranceInfoForm';
import SocialInsurancePeriodForm from 'src/features/Salary/screens/SocialInsurancePeriodForm';
import WorkplaceForm from 'src/features/Salary/screens/WorkplaceForm';
import Career from 'src/features/Salary/screens/Career';

/** Màn hình mở từ tab Lương */
export const SALARY_SCREEN: RootScreenConfig[] = [
  {
    //Sự nghiệp
    name: SCREENS_NAME.CAREER,
    component: Career,
    options: () => ({
      headerTitle: 'Sự nghiệp',
      headerRight: () => <ToggleSalaryButton />,
    }),
  },
  {
    //Thêm/sửa nơi làm việc
    name: SCREENS_NAME.WORKPLACE_FORM,
    component: WorkplaceForm,
    options: ({ route }: ScreenOptions) => ({
      headerTitle: (route.params as { noiLamViecId?: number } | undefined)?.noiLamViecId
        ? 'Sửa nơi làm việc'
        : 'Thêm nơi làm việc',
    }),
  },
  {
    //Thêm/sửa mức lương
    name: SCREENS_NAME.SALARY_FORM,
    component: SalaryForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: (route.params as { mucLuongId?: number } | undefined)?.mucLuongId
        ? 'Sửa mức lương'
        : 'Thêm mức lương',
    }),
  },
  {
    //Bảo hiểm xã hội
    name: SCREENS_NAME.SOCIAL_INSURANCE,
    component: SocialInsurance,
    options: () => ({
      headerTitle: 'Bảo hiểm xã hội',
      // Dùng chung nút mắt với lương: ẩn/hiện mã số BHXH + mức lương đóng
      headerRight: () => <ToggleSalaryButton />,
    }),
  },
  {
    //Sửa thông tin sổ BHXH / thẻ BHYT
    name: SCREENS_NAME.SOCIAL_INSURANCE_INFO_FORM,
    component: SocialInsuranceInfoForm,
    options: () => ({ presentation: 'modal', headerTitle: 'Thông tin sổ & thẻ' }),
  },
  {
    //Thêm/sửa quá trình đóng BHXH
    name: SCREENS_NAME.SOCIAL_INSURANCE_PERIOD_FORM,
    component: SocialInsurancePeriodForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: (route.params as { quaTrinhDongId?: number } | undefined)?.quaTrinhDongId
        ? 'Sửa quá trình đóng'
        : 'Thêm quá trình đóng',
    }),
  },
  {
    //Thêm/sửa mức lương đóng BHXH
    name: SCREENS_NAME.SOCIAL_INSURANCE_LEVEL_FORM,
    component: SocialInsuranceLevelForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: (route.params as { mucDongId?: number } | undefined)?.mucDongId
        ? 'Sửa mức đóng'
        : 'Thêm mức đóng',
    }),
  },
  {
    //Thống kê thu nhập
    name: SCREENS_NAME.INCOME_STATISTICS,
    component: IncomeStatistics,
    options: () => ({
      headerTitle: 'Thống kê thu nhập',
      headerRight: () => <ToggleSalaryButton />,
    }),
  },
  {
    //Tính lương Gross <=> Net
    name: SCREENS_NAME.SALARY_CALCULATOR,
    component: SalaryCalculator,
    options: () => ({ headerTitle: 'Tính lương Gross ↔ Net' }),
  },
  {
    //Ước tính lương hưu
    name: SCREENS_NAME.PENSION_ESTIMATE,
    component: PensionEstimate,
    options: () => ({
      headerTitle: 'Ước tính lương hưu',
      headerRight: () => <ToggleSalaryButton />,
    }),
  },
  {
    //Thêm/sửa mốc sự nghiệp tự thêm
    name: SCREENS_NAME.CAREER_MILESTONE_FORM,
    component: CareerMilestoneForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: (route.params as { mocId?: number } | undefined)?.mocId ? 'Sửa mốc' : 'Thêm mốc',
    }),
  },
  {
    //Thêm/sửa thu nhập ngoài lương
    name: SCREENS_NAME.OTHER_INCOME_FORM,
    component: OtherIncomeForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: (() => {
        const params = route.params as
          | { thuNhapKhacId?: number; noiLamViecId?: number }
          | undefined;
        if (params?.thuNhapKhacId) return 'Sửa thu nhập';
        return params?.noiLamViecId ? 'Thêm thưởng / khác' : 'Thêm thu nhập ngoài công ty';
      })(),
    }),
  },
  {
    //Người phụ thuộc (giảm trừ gia cảnh)
    name: SCREENS_NAME.DEPENDENT_LIST,
    component: DependentList,
    options: () => ({ headerTitle: 'Người phụ thuộc' }),
  },
  {
    //Thêm/sửa người phụ thuộc
    name: SCREENS_NAME.DEPENDENT_FORM,
    component: DependentForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: (route.params as { nguoiPhuThuocId?: number } | undefined)?.nguoiPhuThuocId
        ? 'Sửa người phụ thuộc'
        : 'Thêm người phụ thuộc',
    }),
  },
];
