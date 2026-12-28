import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BodyDayScreen } from '../body/BodyDayScreen';
import { BodyEditScreen } from '../body/BodyEditScreen';
import { BodyImportScreen } from '../body/BodyImportScreen';
import { BodyLogScreen } from '../body/BodyLogScreen';
import { BodyPhotosScreen } from '../body/BodyPhotosScreen';
import { BodyScreen } from '../body/BodyScreen';
import { colors } from '../theme';
import { Dock } from './Dock';
import { navigationRef, type RootParams, type TabParams } from './navigation';

const Stack = createNativeStackNavigator<RootParams>();
const Tab = createBottomTabNavigator<TabParams>();

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.page } };

function Tabs() {
  return (
    <Tab.Navigator
      initialRouteName='Body'
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <Dock {...props} />}
    >
      <Tab.Screen component={BodyScreen} name='Body' />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef} theme={theme}>
      <Stack.Navigator screenOptions={{ animation: 'slide_from_right', headerShown: false }}>
        <Stack.Screen component={Tabs} name='Tabs' />
        <Stack.Screen component={BodyDayScreen} name='BodyDay' />
        <Stack.Screen component={BodyEditScreen} name='BodyEdit' />
        <Stack.Screen component={BodyImportScreen} name='BodyImport' />
        <Stack.Screen
          component={BodyLogScreen}
          name='BodyLog'
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen component={BodyPhotosScreen} name='BodyPhotos' />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
