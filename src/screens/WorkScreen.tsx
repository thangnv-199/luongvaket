import { RootScreenConfig, ScreenOptions } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import WorkplaceForm from 'src/features/Work/screens/WorkplaceForm';
import WorkplaceList from 'src/features/Work/screens/WorkplaceList';

/** Màn hình mở từ tab Công việc */
export const WORK_SCREEN: RootScreenConfig[] = [
  {
    //Nơi làm việc
    name: SCREENS_NAME.WORKPLACE_LIST,
    component: WorkplaceList,
    options: () => ({ headerTitle: 'Nơi làm việc' }),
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
];
