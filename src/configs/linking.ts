import { LinkingOptions } from '@react-navigation/native';
import { SCREENS_NAME } from 'src/constants';
import { RootStackParamList } from './navigation';

// Deep link: myappmylife://<path>. Scheme phải khai báo ở AndroidManifest + Info.plist (SKILL.md mục 8)
export const prefix = 'myappmylife://';

const getLinking = (url: string) => prefix + url;

export const LOGIN = getLinking(SCREENS_NAME.LOGIN); //Đăng nhập
export const EXAMPLE_DETAIL = getLinking(`${SCREENS_NAME.EXAMPLE_DETAIL}`); //Chi tiết ví dụ (?exampleId=)

/**
 * Map dữ liệu thông báo -> deep link. Dùng chung cho thông báo foreground/background/quit state.
 * TODO: thay bằng loại thông báo thật của backend
 */
export function buildDeepLinkFromNotificationData(data: { type?: string; id?: string | number }) {
  switch (data.type) {
    case 'EXAMPLE':
      return `${EXAMPLE_DETAIL}?exampleId=${data.id}`;

    default:
      return null;
  }
}

const LINKING: LinkingOptions<RootStackParamList> = {
  prefixes: [prefix],
  config: {
    screens: {
      [SCREENS_NAME.LOGIN]: SCREENS_NAME.LOGIN, //Đăng nhập
      [SCREENS_NAME.HOME_BOTTOMS_TABS]: SCREENS_NAME.HOME_BOTTOMS_TABS, //Tab chính
      [SCREENS_NAME.EXAMPLE_DETAIL]: SCREENS_NAME.EXAMPLE_DETAIL, //Chi tiết ví dụ
    },
  },
  // Nếu dùng Firebase Messaging: override getInitialURL + subscribe để mở deep link khi bấm thông báo
  // (xem SKILL.md mục 9)
};

export default LINKING;
