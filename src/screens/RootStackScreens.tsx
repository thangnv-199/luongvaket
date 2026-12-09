import HomeBottomTabs from 'src/components/HomeBottomTabs';
import { RootScreenConfig } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import Login from 'src/features/Login';
import { ACCOUNT_SCREEN } from './AccountScreen';
import { EXAMPLE_SCREEN } from './ExampleScreen';
import { WORK_SCREEN } from './WorkScreen';

/**
 * Toàn bộ màn hình của root stack. Mỗi nhóm màn hình khai báo trong 1 file
 * src/screens/<Group>Screen.tsx (mảng RootScreenConfig[]) rồi spread vào đây.
 */
export const ROOT_STACK_SCREENS: RootScreenConfig[] = [
  {
    //Đăng nhập
    name: SCREENS_NAME.LOGIN,
    component: Login,
    options: { headerShown: false },
  },
  {
    //Tab chính
    name: SCREENS_NAME.HOME_BOTTOMS_TABS,
    component: HomeBottomTabs,
    options: { headerShown: false },
  },

  ...ACCOUNT_SCREEN,
  ...WORK_SCREEN,
  ...EXAMPLE_SCREEN,
];
