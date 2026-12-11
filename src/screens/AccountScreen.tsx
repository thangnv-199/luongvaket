import { RootScreenConfig } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import BackupRestore from 'src/features/Account/screens/BackupRestore';
import DataManagement from 'src/features/Account/screens/DataManagement';
import PersonalInfo from 'src/features/Account/screens/PersonalInfo';
import Changelog from 'src/features/Account/screens/Changelog';
import HelpCenter from 'src/features/Account/screens/HelpCenter';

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
  {
    //Quản lý dữ liệu & thông tin app
    name: SCREENS_NAME.DATA_MANAGEMENT,
    component: DataManagement,
    options: () => ({ headerTitle: 'Quản lý dữ liệu' }),
  },
  {
    //Trợ giúp (câu hỏi thường gặp)
    name: SCREENS_NAME.HELP_CENTER,
    component: HelpCenter,
    options: () => ({ headerTitle: 'Trợ giúp' }),
  },
  {
    //Có gì mới
    name: SCREENS_NAME.CHANGELOG,
    component: Changelog,
    options: () => ({ headerTitle: 'Có gì mới' }),
  },
];
