import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'react-native';
import { RootStackParamList } from './configs/navigation';
import { useColorSchemeApp } from './configs/theme';
import { SCREENS_NAME } from './constants';
import useConfirmExitApp from './hooks/useConfirmExitApp';
import useRefetchQueryOnAppFocus from './hooks/useRefetchQueryOnAppFocus';
import { ROOT_STACK_SCREENS } from './screens/RootStackScreens';

const Stack = createStackNavigator<RootStackParamList>();

const App = () => {
  const colorScheme = useColorSchemeApp();
  useConfirmExitApp();
  useRefetchQueryOnAppFocus();
  // Nếu dùng thông báo: useNotificationForegroundHandle() ở đây (SKILL.md mục 9)

  return (
    <>
      {/* Android 15+ luôn edge-to-edge (edgeToEdgeEnabled): status bar trong suốt, padding do SafeArea xử lý */}
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />

      <Stack.Navigator
        initialRouteName={SCREENS_NAME.HOME_BOTTOMS_TABS}
        screenOptions={{
          headerTitleAlign: 'center',
          headerBackButtonDisplayMode: 'minimal',
          headerStyle: { elevation: 0, shadowOpacity: 0 },
        }}
      >
        {ROOT_STACK_SCREENS.map((screen) => (
          <Stack.Screen key={screen.name} {...screen} />
        ))}
      </Stack.Navigator>
    </>
  );
};

export default App;
