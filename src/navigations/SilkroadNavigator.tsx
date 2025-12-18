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
import { Platform, View } from 'react-native';
import SignalScreen from '../screens/SignalScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import ProfileNavigator from './ProfileNavigator';
import { useGameStore } from '../store/gameStore';
import { triggerFullRefresh } from '../store/refreshStore';
import LFA from '../components/LFA/LFA';
import { useLFAStore } from '../store/LFA/LFAStore';
import { useState } from 'react';

const Tab = createBottomTabNavigator<SilkroadTabParamList>();

// Seçili oyuna göre tab bar label'ı döndür
const getGameTabLabel = (selectedGame: string): string => {
  switch (selectedGame) {
    case 'Market':
      return 'Market';
    case 'MineRift':
      return 'Mine Rift';
    case 'MergeFall':
      return 'Merge Fall';
    case 'PVPArena':
      return 'PVP Arena';
    case 'LFA':
      return 'LFA';
    default:
      return 'Game';
  }
};

const getActiveRouteName = (state: any): string => {
  const route = state.routes[state.index];
  if (route.state) {
    return getActiveRouteName(route.state);
  }
  return route.name;
};

const SilkroadNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { selectedGame } = useGameStore();
  const visibility = useLFAStore(state => state.visibility);

  const [currentRoute, setCurrentRoute] = useState('Silkroad');

  const shouldShowLFA = () => {
    if (currentRoute === 'LFA') return true;
    if (visibility === 'hidden') return false;
    if (visibility === 'signalOnly') return currentRoute === 'Signal';
    return true;
  };

  console.debug('SilkroadNavigator Render');
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        initialRouteName="Silkroad"
        backBehavior="history"
        screenListeners={{
          state: e => {
            const name = getActiveRouteName(e.data.state);
            setCurrentRoute(name);
          },
        }}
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
          headerShown: true,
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
          options={{
            tabBarIcon: p => <TabBarIcon icon="signal" {...p} />,
          }}
          // listeners={({ navigation, route }) => ({
          //   tabPress: e => {
          //     if (navigation.isFocused()) {
          //       triggerFullRefresh('Signal');
          //     }
          //   },
          // })}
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
          // listeners={({ navigation, route }) => ({
          //   tabPress: e => {
          //     // Eğer zaten bu tab'daysa sayfayı yenile
          //     if (navigation.isFocused()) {
          //       triggerFullRefresh('Silkroad');
          //     }
          //   },
          // })}
        />
        <Tab.Screen
          name="Game"
          component={GameNavigator}
          options={({
            route,
          }: {
            route: RouteProp<SilkroadTabParamList, 'Game'>;
          }) => {
            const focused = getFocusedRouteNameFromRoute(route) ?? 'GameHub';
            const title =
              focused === 'Market'
                ? 'Market'
                : focused === 'PVPArena'
                ? 'PVP Arena'
                : focused === 'MineRift'
                ? 'Mine Rift'
                : focused === 'MergeFall'
                ? 'Merge Fall'
                : focused === 'LFA'
                ? 'LFA'
                : 'Game';

            // Tab bar'da seçili oyunun adını göster
            const tabLabel = getGameTabLabel(selectedGame);

            // Icon'u seçili oyuna göre belirle
            const gameIcon: 'game' | 'market' | 'lfa' =
              selectedGame === 'Market'
                ? 'market'
                : selectedGame === 'LFA'
                ? 'lfa'
                : 'game';

            return {
              tabBarIcon: p => <TabBarIcon icon={gameIcon} {...p} />,
              tabBarLabel: p => <TabBarLabel {...p}>{tabLabel}</TabBarLabel>,
              tabBarButton: props => <GameTabButton {...props} />,
              headerTitle: title,
              headerShown: false,
            };
          }}
        />
        <Tab.Screen
          name="Leaderboard"
          component={LeaderboardScreen}
          options={{
            tabBarButton: () => null,
            tabBarItemStyle: { display: 'none' },
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileNavigator}
          options={{
            tabBarButton: () => null,
            tabBarItemStyle: { display: 'none' },
            headerShown: false,
          }}
        />
      </Tab.Navigator>

      {/* Global LFA Overlay */}
      {shouldShowLFA() && <LFA />}
    </View>
  );
};

export default SilkroadNavigator;
