import HomeBottomTabs from 'src/components/HomeBottomTabs';
import { RootScreenConfig } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import { ACCOUNT_SCREEN } from './AccountScreen';
import { HOME_SCREEN } from './HomeScreen';
import { INVESTMENT_SCREEN } from './InvestmentScreen';
import { WORK_SCREEN } from './WorkScreen';

/**
 * Toàn bộ màn hình của root stack. Mỗi nhóm màn hình khai báo trong 1 file
 * src/screens/<Group>Screen.tsx (mảng RootScreenConfig[]) rồi spread vào đây.
 */
export const ROOT_STACK_SCREENS: RootScreenConfig[] = [
  {
    //Tab chính
    name: SCREENS_NAME.HOME_BOTTOMS_TABS,
    component: HomeBottomTabs,
    options: { headerShown: false },
  },

  ...HOME_SCREEN,
  ...ACCOUNT_SCREEN,
  ...WORK_SCREEN,
  ...INVESTMENT_SCREEN,
];
