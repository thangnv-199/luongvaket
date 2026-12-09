import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// TODO: tạm tắt đăng nhập, mở lại ProtectedScreen khi bật lại login
// import ProtectedScreen from 'src/components/ProtectedScreen';
import { RootStackParamList } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import Account from 'src/features/Account';
import Market from 'src/features/Market';
import Home from 'src/features/Home';
import Work from 'src/features/Work';
import TabBar from './components/TabBar';

const Tab = createBottomTabNavigator<RootStackParamList>();

/**
 * @screen
 * @description Tab chính của app, chỉ vào được khi đã đăng nhập (ProtectedScreen).
 * Giao diện thanh tab theo Figma: components/TabBar
 */
export default function HomeBottomTabs() {
  return (
    // TODO: tạm tắt đăng nhập, bọc lại <ProtectedScreen> khi bật lại login
    // <ProtectedScreen>
    <Tab.Navigator
      initialRouteName={SCREENS_NAME.HOME}
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name={SCREENS_NAME.HOME} component={Home} />
      <Tab.Screen name={SCREENS_NAME.GAME} component={Market} />
      <Tab.Screen name={SCREENS_NAME.NEWS} component={Work} />
      <Tab.Screen name={SCREENS_NAME.ACCOUNT} component={Account} />
    </Tab.Navigator>
    // </ProtectedScreen>
  );
}
