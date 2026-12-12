import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { RootStackParamList } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import Account from 'src/features/Account';
import Vault from 'src/features/Vault';
import Home from 'src/features/Home';
import Salary from 'src/features/Salary';
import TabBar from './components/TabBar';

const Tab = createBottomTabNavigator<RootStackParamList>();

/**
 * @screen
 * @description Tab chính của app.
 * Giao diện thanh tab theo Figma: components/TabBar
 */
export default function HomeBottomTabs() {
  return (
    <Tab.Navigator
      initialRouteName={SCREENS_NAME.HOME}
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name={SCREENS_NAME.HOME} component={Home} />
      <Tab.Screen name={SCREENS_NAME.VAULT} component={Vault} />
      <Tab.Screen name={SCREENS_NAME.SALARY} component={Salary} />
      <Tab.Screen name={SCREENS_NAME.ACCOUNT} component={Account} />
    </Tab.Navigator>
  );
}
