import { RootScreenConfig, RootStackParamList, ScreenOptions } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import CoinDetail from 'src/features/Vault/screens/CoinDetail';
import ImportTransactions from 'src/features/Vault/screens/ImportTransactions';
import Portfolio from 'src/features/Vault/screens/Portfolio';
import PriceForm from 'src/features/Vault/screens/PriceForm';
import TransactionForm from 'src/features/Vault/screens/TransactionForm';
import { CAU_HINH_DAU_TU } from 'src/features/Vault/services/Vault.config';
import ToggleSalaryButton from 'src/features/Salary/components/ToggleSalaryButton';

/** Cấu hình loại tài sản theo route param loaiTaiSan */
const layCauHinh = (route: ScreenOptions['route']) =>
  CAU_HINH_DAU_TU[(route.params as RootStackParamList['AssetPortfolio']).loaiTaiSan];

/** Màn hình mở từ tab Két (dùng chung cho vàng, bạc qua param loaiTaiSan) */
export const VAULT_SCREEN: RootScreenConfig[] = [
  {
    //Danh mục vàng / bạc
    name: SCREENS_NAME.ASSET_PORTFOLIO,
    component: Portfolio,
    options: ({ route }: ScreenOptions) => ({
      headerTitle: layCauHinh(route).ten,
      // Dùng chung nút mắt với lương: ẩn/hiện số tiền
      headerRight: () => <ToggleSalaryButton />,
    }),
  },
  {
    //Thêm/sửa giao dịch mua/bán
    name: SCREENS_NAME.ASSET_TRANSACTION_FORM,
    component: TransactionForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: (route.params as RootStackParamList['AssetTransactionForm']).giaoDichId
        ? 'Sửa giao dịch'
        : `Thêm giao dịch ${layCauHinh(route).tenThuong}`,
    }),
  },
  {
    //Nhập giá tay
    name: SCREENS_NAME.ASSET_PRICE_FORM,
    component: PriceForm,
    options: ({ route }: ScreenOptions) => ({
      presentation: 'modal',
      headerTitle: `Nhập giá ${layCauHinh(route).tenThuong}`,
    }),
  },
  {
    //Nhập giao dịch tiền số từ file CSV của sàn
    name: SCREENS_NAME.ASSET_IMPORT,
    component: ImportTransactions,
    options: () => ({ headerTitle: 'Nhập CSV' }),
  },
  {
    //Chi tiết 1 coin
    name: SCREENS_NAME.COIN_DETAIL,
    component: CoinDetail,
    options: ({ route }: ScreenOptions) => ({
      headerTitle: (route.params as RootStackParamList['CoinDetail']).tenNgan ?? 'Chi tiết coin',
      headerRight: () => <ToggleSalaryButton />,
    }),
  },
];
