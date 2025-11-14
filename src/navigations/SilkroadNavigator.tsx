import { SilkroadTabParamList } from './types';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import SilkroadScreen from '../screens/SilkroadScreen';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { verticalScale } from '../utils/metrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabBarIcon from './components/TabBarIcon';
import TabBarLabel from './components/TabBarLabel';
import TabBarHeader from './components/TabBarHeader';
import CenterTabButton from './components/CenterTabButton';
import GameTabButton from './components/GameTabButton';
import GameNavigator from './GameNavigator';
import {
  getFocusedRouteNameFromRoute,
  RouteProp,
} from '@react-navigation/native';
import { Platform } from 'react-native';
import SignalScreen from '../screens/SignalScreen';

const Tab = createBottomTabNavigator<SilkroadTabParamList>();

const SilkroadNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  console.debug('SilkroadNavigator Render');
  return (
    <Tab.Navigator
      initialRouteName="Silkroad"
      screenOptions={{
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          height:
            verticalScale(70) +
            (insets.bottom === 0 ? verticalScale(15) : insets.bottom),
          borderTopWidth: 0,
          paddingBottom: Platform.select({
            android: insets.bottom === 0 ? verticalScale(15) : insets.bottom,
            ios: insets.bottom,
          }),
        },
        header: props => <TabBarHeader {...props} />,
        tabBarLabel: props => <TabBarLabel {...props} />,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onBackground,
        tabBarItemStyle: {
          alignItems: 'center',
          flexDirection: 'row',
        },
      }}
    >
      <Tab.Screen
        name="Signal"
        component={SignalScreen}
        options={{ tabBarIcon: p => <TabBarIcon icon="signal" {...p} /> }}
      />
      <Tab.Screen
        name="Silkroad"
        component={SilkroadScreen}
        options={{
          tabBarIcon: p => <TabBarIcon icon="silkroad" {...p} />,
          tabBarLabel: () => null,
          tabBarButton: btnProps => (
            <CenterTabButton {...btnProps} routeName="Silkroad" />
          ),
        }}
      />
      <Tab.Screen
        name="Game"
        component={GameNavigator}
        options={({
          route,
        }: {
          route: RouteProp<SilkroadTabParamList, 'Game'>;
        }) => {
          const focused = getFocusedRouteNameFromRoute(route) ?? 'GameHub'; // GameNavigator'ın initial route'u
          const title =
            focused === 'Market'
              ? 'Market'
              : focused === 'PVPArena'
              ? 'PVP Arena'
              : focused === 'MineRift'
              ? 'Mine Rift'
              : focused === 'MergeFall'
              ? 'Merge Fall'
              : 'Game';

          return {
            tabBarIcon: p => <TabBarIcon icon="game" {...p} />,
            tabBarButton: props => <GameTabButton {...props} />,
            headerTitle: title,
            headerShown: false,
          };
        }}
      />
    </Tab.Navigator>
  );
};

export default SilkroadNavigator;
