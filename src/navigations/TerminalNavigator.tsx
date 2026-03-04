import { TerminalTabParamList, MainStackParamList } from './types';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { verticalScale, moderateScale } from '../utils/metrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabBarHeader from './components/TabBarHeader';
import { View, Text, StyleSheet } from 'react-native';
import ActivityScreen from '../screens/ActivityScreen';
import ProfileNavigator from './ProfileNavigator';
import LFAScreen from '../screens/LFAScreen';
import { triggerFullRefresh } from '../store/refreshStore';
import {
  useModuleStore,
  useSelectedModuleConfig,
  ModuleId,
} from '../store/moduleStore';
import { Icon } from '../components/Icon';

// Screens
import TerminalScreenV2 from '../screens/TerminalScreenV2';
import TerminalScreen from '../screens/TerminalScreen';
import MarketScreen from '../screens/MarketScreen';
import SignalScreen from '../screens/SignalScreen';
import ProPlaceholderScreen from '../screens/ProPlaceholderScreen';
import TerminalProScreen from '../screens/TerminalProScreen';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useCallback } from 'react';
import { COLORS } from '../theme/colors';

const Tab = createBottomTabNavigator<TerminalTabParamList>();

// ---------------------------------------------------------------------------
// ModuleMainScreen — single component for the center tab.
// By always using the same component reference, React Navigation never
// unmounts/remounts the tab content when the selected module changes.
// This is critical for Unity: the UnityGameLayer inside stays alive.
// ---------------------------------------------------------------------------

const ModuleContent: React.FC<{ moduleId: ModuleId }> = React.memo(
  ({ moduleId }) => {
    switch (moduleId) {
      case 'Terminal':
        return <TerminalScreenV2 />;
      case 'Market':
        return <MarketScreen />;
      case 'Signal':
        return <SignalScreen />;
      default:
        return <TerminalScreenV2 />;
    }
  },
);

const ModuleMainScreen: React.FC = () => {
  const selectedModule = useModuleStore(s => s.selectedModule);

  return (
    <View style={styles.moduleMainContainer}>
      <ModuleContent moduleId={selectedModule} />
    </View>
  );
};

// ---------------------------------------------------------------------------

const getProScreenComponent = (moduleId: ModuleId) => {
  switch (moduleId) {
    case 'Terminal':
      return TerminalProScreen;
    default:
      return ProPlaceholderScreen;
  }
};

type TabLabelProps = {
  children: string;
  focused: boolean;
};

const TabLabel: React.FC<TabLabelProps> = ({ children, focused }) => {
  const { theme } = useTheme();
  return (
    <Text
      style={[
        styles.tabLabel,
        {
          color: focused ? theme.colors.primaryActive : theme.colors.primary,
        },
      ]}
    >
      {children}
    </Text>
  );
};

const TerminalNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const selectedModule = useModuleStore(state => state.selectedModule);
  const moduleConfig = useSelectedModuleConfig();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const tabBarHeight =
    verticalScale(65) +
    (insets.bottom === 0 ? verticalScale(10) : insets.bottom);

  useEffect(() => {
    if (moduleConfig.state === 'locked') {
      navigation.navigate('LockScreen', {
        title: moduleConfig.label,
        subtitle: moduleConfig.lockMessage,
      });
    }
  }, [moduleConfig, navigation]);

  const ProScreenComponent = useMemo(
    () => getProScreenComponent(selectedModule),
    [selectedModule],
  );

  const ActivityLabel = useCallback(
    ({ focused }: { focused: boolean }) => (
      <TabLabel focused={focused}>Activity</TabLabel>
    ),
    [],
  );
  const ActivityIcon = useCallback(
    ({ focused }: { focused: boolean }) => (
      <Icon
        name={focused ? 'activity-active' : 'activity-inactive'}
        size={24}
      />
    ),
    [],
  );

  const ModuleMainLabel = useCallback(
    ({ focused }: { focused: boolean }) => (
      <TabLabel focused={focused}>{moduleConfig.label}</TabLabel>
    ),
    [moduleConfig.label],
  );
  const ModuleMainIcon = useCallback(
    ({ focused }: { focused: boolean }) => (
      <Icon name={focused ? 'swap-active' : 'swap-inactive'} size={24} />
    ),
    [],
  );

  const ProLabel = useCallback(
    ({ focused }: { focused: boolean }) => (
      <TabLabel focused={focused}>Pro</TabLabel>
    ),
    [],
  );
  const ProIcon = useCallback(
    ({ focused }: { focused: boolean }) => (
      <Icon name={focused ? 'pro-active' : 'pro-inactive'} size={24} />
    ),
    [],
  );
  const renderTabBarHeader = useCallback(
    (props: any) => <TabBarHeader {...props} />,
    [],
  );

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        initialRouteName="ModuleMain"
        backBehavior="initialRoute"
        screenOptions={{
          lazy: true,
          freezeOnBlur: true,
          tabBarStyle: {
            backgroundColor: theme.colors.background2,
            height: tabBarHeight,
            borderTopWidth: 1,
            paddingTop: verticalScale(8),
            borderColor: COLORS.white5,
          },
          tabBarItemStyle: {
            justifyContent: 'center',
            alignItems: 'center',
          },
          headerShown: true,
          header: renderTabBarHeader,
        }}
      >
        {/* Left Tab - Activity */}
        <Tab.Screen
          name="Activity"
          component={ActivityScreen}
          options={{
            headerShown: false,
            tabBarLabel: ActivityLabel,
            tabBarIcon: ActivityIcon,
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              if (nav.isFocused()) {
                e.preventDefault();
                triggerFullRefresh('Activity');
              }
            },
          })}
        />

        {/* Center Tab - Module Main
            IMPORTANT: Always the same component (ModuleMainScreen).
            No unmountOnBlur — keeps the UnityGameLayer alive across tab switches. */}
        <Tab.Screen
          name="ModuleMain"
          component={ModuleMainScreen}
          options={{
            headerTitle: moduleConfig.label,
            headerShown:
              selectedModule && moduleConfig.label !== 'Terminal',
            tabBarLabel: ModuleMainLabel,
            tabBarIcon: ModuleMainIcon,
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              if (nav.isFocused()) {
                e.preventDefault();
                triggerFullRefresh(selectedModule);
              }
            },
          })}
        />

        {/* Right Tab - Pro Mode */}
        <Tab.Screen
          name="ModulePro"
          component={ProScreenComponent}
          options={{
            headerTitle: 'Terminal Pro',
            tabBarLabel: ProLabel,
            tabBarIcon: ProIcon,
          }}
        />

        {/* Hidden tabs */}
        <Tab.Screen
          name="LFA"
          component={LFAScreen}
          options={{
            headerShown: false,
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
        <Tab.Screen
          name="OldTerminal"
          component={TerminalScreen}
          options={{
            tabBarButton: () => null,
            tabBarItemStyle: { display: 'none' },
            headerShown: true,
            headerTitle: 'Camel',
          }}
        />
      </Tab.Navigator>
    </View>
  );
};

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: moderateScale(10),
    fontFamily: 'DMSans-SemiBold',
    marginTop: verticalScale(4),
  },
  moduleMainContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
});

export default TerminalNavigator;
