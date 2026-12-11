import { RootScreenConfig } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import BackupRestore from 'src/features/Account/screens/BackupRestore';
import DataManagement from 'src/features/Account/screens/DataManagement';
import PersonalInfo from 'src/features/Account/screens/PersonalInfo';
import Changelog from 'src/features/Account/screens/Changelog';
import HelpCenter from 'src/features/Account/screens/HelpCenter';
import AppInfo from 'src/features/Account/screens/AppInfo';
import DataSources from 'src/features/Account/screens/DataSources';
import PrivacyInfo from 'src/features/Account/screens/PrivacyInfo';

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
    //Quản lý dữ liệu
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
  {
    //Thông tin ứng dụng
    name: SCREENS_NAME.APP_INFO,
    component: AppInfo,
    options: () => ({ headerTitle: 'Thông tin ứng dụng' }),
  },
  {
    //Nguồn dữ liệu
    name: SCREENS_NAME.DATA_SOURCES,
    component: DataSources,
    options: () => ({ headerTitle: 'Nguồn dữ liệu' }),
  },
  {
    //Quyền riêng tư
    name: SCREENS_NAME.PRIVACY_INFO,
    component: PrivacyInfo,
    options: () => ({ headerTitle: 'Quyền riêng tư' }),
  },
];
