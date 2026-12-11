import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { RootStackParamList } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import Account from 'src/features/Account';
import Investment from 'src/features/Investment';
import Home from 'src/features/Home';
import Work from 'src/features/Work';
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
      <Tab.Screen name={SCREENS_NAME.INVESTMENT} component={Investment} />
      <Tab.Screen name={SCREENS_NAME.WORK} component={Work} />
      <Tab.Screen name={SCREENS_NAME.ACCOUNT} component={Account} />
    </Tab.Navigator>
  );
}
