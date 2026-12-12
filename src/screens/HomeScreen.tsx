import { RootScreenConfig } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import HomeCustomize from 'src/features/Home/screens/HomeCustomize';

/** Màn hình mở từ tab Trang chủ */
export const HOME_SCREEN: RootScreenConfig[] = [
  {
    //Tuỳ chỉnh trang chủ
    name: SCREENS_NAME.HOME_CUSTOMIZE,
    component: HomeCustomize,
    options: { headerTitle: 'Tuỳ chỉnh trang chủ' },
  },
];
