import { TerminalTabParamList } from './types';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import TerminalScreen from '../screens/TerminalScreen';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { verticalScale } from '../utils/metrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabBarIcon from './components/TabBarIcon';
import TabBarLabel from './components/TabBarLabel';
import TabBarHeader from './components/TabBarHeader';
import CenterTabButton from './components/CenterTabButton';
import MarketScreen from '../screens/MarketScreen';
import { Platform, View } from 'react-native';
import SignalScreen from '../screens/SignalScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import ProfileNavigator from './ProfileNavigator';
import LFA from '../components/LFA/LFA';
import { useLFAStore } from '../store/LFA/LFAStore';
import { useState } from 'react';
import { triggerFullRefresh } from '../store/refreshStore';

const Tab = createBottomTabNavigator<TerminalTabParamList>();

const getActiveRouteName = (state: any): string => {
  const route = state.routes[state.index];
  if (route.state) {
    return getActiveRouteName(route.state);
  }
  return route.name;
};

const TerminalNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const visibility = useLFAStore(state => state.visibility);

  const [currentRoute, setCurrentRoute] = useState('Terminal');

  const shouldShowLFA = () => {
    if (currentRoute === 'LFA') return true;
    if (visibility === 'hidden') return false;
    if (visibility === 'signalOnly') return currentRoute === 'Signal';
    return true;
  };

  console.debug('TerminalNavigator Render');
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        initialRouteName="Terminal"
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
          listeners={({ navigation }) => ({
            tabPress: e => {
              if (navigation.isFocused()) {
                e.preventDefault();
                triggerFullRefresh('Signal');
              }
            },
          })}
        />
        <Tab.Screen
          name="Terminal"
          component={TerminalScreen}
          options={{
            tabBarIcon: p => <TabBarIcon icon="terminal" {...p} />,
            tabBarLabel: () => null,
            tabBarButton: btnProps => (
              <CenterTabButton {...btnProps} routeName="Terminal" />
            ),
          }}
          listeners={({ navigation }) => ({
            tabPress: e => {
              if (navigation.isFocused()) {
                e.preventDefault();
                triggerFullRefresh('Terminal');
              }
            },
          })}
        />
        <Tab.Screen
          name="Market"
          component={MarketScreen}
          options={{
            tabBarIcon: p => <TabBarIcon icon="market" {...p} />,
            tabBarLabel: p => <TabBarLabel {...p}>Market</TabBarLabel>, 
          }}
          listeners={({ navigation }) => ({
            tabPress: e => {
              if (navigation.isFocused()) {
                e.preventDefault();
                triggerFullRefresh('Market');
              }
            },
          })}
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

export default TerminalNavigator;
