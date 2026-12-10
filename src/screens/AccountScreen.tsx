import { RootScreenConfig } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import BackupRestore from 'src/features/Account/screens/BackupRestore';
import PersonalInfo from 'src/features/Account/screens/PersonalInfo';

/** Màn hình mở từ tab Tài khoản */
export const ACCOUNT_SCREEN: RootScreenConfig[] = [
  {
    //Thông tin cá nhân
    name: SCREENS_NAME.PERSONAL_INFO,
    component: PersonalInfo,
    options: () => ({ headerTitle: 'Thông tin cá nhân' }),
  },
  {
    //Sao lưu & khôi phục dữ liệu
    name: SCREENS_NAME.BACKUP_RESTORE,
    component: BackupRestore,
    options: () => ({ headerTitle: 'Sao lưu & khôi phục' }),
  },
];
