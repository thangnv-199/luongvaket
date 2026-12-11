import { LinkingOptions } from '@react-navigation/native';
import { SCREENS_NAME } from 'src/constants';
import { RootStackParamList } from './navigation';

// Deep link: luongket://<path>. Scheme phải khai báo ở AndroidManifest + Info.plist (SKILL.md mục 8)
export const prefix = 'luongket://';

const LINKING: LinkingOptions<RootStackParamList> = {
  prefixes: [prefix],
  config: {
    screens: {
      [SCREENS_NAME.HOME_BOTTOMS_TABS]: SCREENS_NAME.HOME_BOTTOMS_TABS, //Tab chính
    },
  },
  // Nếu dùng Firebase Messaging: override getInitialURL + subscribe để mở deep link khi bấm thông báo
  // (xem SKILL.md mục 9)
};

export default LINKING;
