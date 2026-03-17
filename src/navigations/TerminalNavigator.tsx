import React, { useCallback } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../utils/metrics';
import { Icon } from '../components/Icon';
import { COLORS } from '../theme/colors';
import TabBarHeader from './components/TabBarHeader';
import ActivityScreen from '../screens/ActivityScreen';
import TerminalScreen from '../screens/TerminalScreen';
import ProScreen from '../screens/ProScreen';
import LFAScreen from '../screens/LFAScreen';
import ProfileNavigator from './ProfileNavigator';
import { triggerFullRefresh } from '../store/refreshStore';
import { TerminalTabParamList } from './types';
import { useTerminalStore } from '../screens/TerminalScreen/store/terminalStore';
import { getRefreshScopeForModule } from '../screens/TerminalScreen/services/terminalModule.service';

const Tab = createBottomTabNavigator<TerminalTabParamList>();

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
          color: focused ? theme.colors.primaryActive : COLORS.white,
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
  const activeModule = useTerminalStore(state => state.activeModule);

  const tabBarHeight =
    verticalScale(65) +
    (insets.bottom === 0 ? verticalScale(10) : insets.bottom);

  const ActivityLabel = useCallback(
    ({ focused }: { focused: boolean }) => (
      <TabLabel focused={focused}>Activity</TabLabel>
    ),
    [],
  );
  const ActivityIcon = useCallback(
    ({ focused }: { focused: boolean }) => (
      <Icon
        name="activity-tab"
        size={20}
        color={focused ? theme.colors.primaryActive : COLORS.white}
        fill="none"
      />
    ),
    [theme.colors.primaryActive],
  );
  const ModuleMainLabel = useCallback(
    ({ focused }: { focused: boolean }) => (
      <TabLabel focused={focused}>Terminal</TabLabel>
    ),
    [],
  );
  const ModuleMainIcon = useCallback(
    ({ focused }: { focused: boolean }) => (
      <Icon
        name="terminal-tab"
        size={20}
        color={focused ? theme.colors.primaryActive : COLORS.white}
        fill="none"
      />
    ),
    [theme.colors.primaryActive],
  );
  const ProLabel = useCallback(
    ({ focused }: { focused: boolean }) => (
      <TabLabel focused={focused}>Pro</TabLabel>
    ),
    [],
  );
  const ProIcon = useCallback(
    ({ focused }: { focused: boolean }) => (
      <Icon
        name="pro"
        size={20}
        color={focused ? theme.colors.primaryActive : COLORS.white}
        fill="none"
      />
    ),
    [theme.colors.primaryActive],
  );
  const renderTabBarHeader = useCallback(
    (props: any) => <TabBarHeader {...props} />,
    [],
  );

  const refreshCurrentModule = useCallback(() => {
    triggerFullRefresh(getRefreshScopeForModule(activeModule));
  }, [activeModule]);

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

        <Tab.Screen
          name="ModuleMain"
          component={TerminalScreen}
          options={{
            headerShown: false,
            tabBarLabel: ModuleMainLabel,
            tabBarIcon: ModuleMainIcon,
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              if (nav.isFocused()) {
                e.preventDefault();
                refreshCurrentModule();
              }
            },
          })}
        />

        <Tab.Screen
          name="ModulePro"
          component={ProScreen}
          options={{
            headerShown: false,
            tabBarLabel: ProLabel,
            tabBarIcon: ProIcon,
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              if (nav.isFocused()) {
                e.preventDefault();
                refreshCurrentModule();
              }
            },
          })}
        />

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
      </Tab.Navigator>
    </View>
  );
};

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: moderateScale(10),
    fontFamily: 'Inter-SemiBold',
    marginTop: verticalScale(4),
  },
});

export default TerminalNavigator;
