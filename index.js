// Polyfill crypto.getRandomValues (sinh khoá/nonce mã hoá file sao lưu), phải import trước mọi thứ
import 'react-native-get-random-values';
import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import { name as appName } from './app.json';
import Main from './src/Main';

// Nếu dùng Firebase Messaging / Notifee: đăng ký background handler ở đây (xem SKILL.md mục 9)

AppRegistry.registerComponent(appName, () => Main);
