import { RootScreenConfig, ScreenOptions } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import GoldPortfolio from 'src/features/Investment/screens/GoldPortfolio';
import GoldPriceForm from 'src/features/Investment/screens/GoldPriceForm';
import GoldTransactionForm from 'src/features/Investment/screens/GoldTransactionForm';
import ToggleSalaryButton from 'src/features/Work/components/ToggleSalaryButton';

/** Màn hình mở từ tab Đầu tư */
export const INVESTMENT_SCREEN: RootScreenConfig[] = [
  {
    //Danh mục vàng
    name: SCREENS_NAME.GOLD_PORTFOLIO,
    component: GoldPortfolio,
    options: () => ({
      headerTitle: 'Vàng',
      // Dùng chung nút mắt với lương: ẩn/hiện số tiền
      headerRight: () => <ToggleSalaryButton />,
    }),
  },
  {
    //Thêm/sửa giao dịch mua/bán vàng
    name: SCREENS_NAME.GOLD_TRANSACTION_FORM,
    component: GoldTransactionForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: (route.params as { giaoDichId?: number } | undefined)?.giaoDichId
        ? 'Sửa giao dịch'
        : 'Thêm giao dịch vàng',
    }),
  },
  {
    //Nhập giá vàng tay
    name: SCREENS_NAME.GOLD_PRICE_FORM,
    component: GoldPriceForm,
    options: { presentation: 'modal', headerTitle: 'Nhập giá vàng' },
  },
];
