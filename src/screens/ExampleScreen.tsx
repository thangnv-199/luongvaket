import { RootScreenConfig } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import ExampleCreate from 'src/features/Example/screens/ExampleCreate';
import ExampleDetail from 'src/features/Example/screens/ExampleDetail';
import ExampleList from 'src/features/Example/screens/ExampleList';

/** Danh sách màn hình ví dụ */
export const EXAMPLE_SCREEN: RootScreenConfig[] = [
  {
    //Danh sách ví dụ (không còn nằm trong tab chính)
    name: SCREENS_NAME.EXAMPLE_LIST,
    component: ExampleList,
    options: { headerShown: false },
  },
  {
    //Chi tiết ví dụ
    name: SCREENS_NAME.EXAMPLE_DETAIL,
    component: ExampleDetail,
    options: () => ({ headerTitle: 'Chi tiết ví dụ' }),
  },
  {
    //Tạo mới ví dụ
    name: SCREENS_NAME.EXAMPLE_CREATE,
    component: ExampleCreate,
    options: () => ({
      presentation: 'modal',
      headerTitle: 'Tạo mới ví dụ',
    }),
  },
];
