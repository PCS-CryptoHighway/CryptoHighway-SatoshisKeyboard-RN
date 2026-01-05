import { TerminalTabParamList, MainStackParamList } from './types';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { verticalScale, moderateScale } from '../utils/metrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ModuleSelectionMenu from './components/ModuleSelectionMenu';
import TabBarHeader from './components/TabBarHeader';
import { Platform, View, Text, StyleSheet } from 'react-native';
import SignalScreen from '../screens/SignalScreen';
import ProfileNavigator from './ProfileNavigator';
import { useLFAStore } from '../store/LFA/LFAStore';
import LFA from '../components/LFA/LFA';
import { triggerFullRefresh } from '../store/refreshStore';
import {
  useModuleStore,
  useSelectedModuleConfig,
  ModuleId,
} from '../store/moduleStore';

// Screens
import TerminalScreen from '../screens/TerminalScreen';
import MarketScreen from '../screens/MarketScreen';
import LFAScreen from '../screens/LFAScreen';
import ProPlaceholderScreen from '../screens/ProPlaceholderScreen';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';

const Tab = createBottomTabNavigator<TerminalTabParamList>();

// Helper to get main screen component based on module
const getMainScreenComponent = (moduleId: ModuleId) => {
  switch (moduleId) {
    case 'Terminal':
      return TerminalScreen;
    case 'Market':
      return MarketScreen;
    case 'LFA':
      return LFAScreen;
    default:
      return TerminalScreen;
  }
};

const getProScreenComponent = (moduleId: ModuleId) => {
  switch (moduleId) {
    default:
      return ProPlaceholderScreen;
  }
};

const TabLabel: React.FC<{ children: string; focused: boolean }> = ({
  children,
  focused,
}) => {
  const { theme } = useTheme();
  return (
    <Text
      style={[
        styles.tabLabel,
        {
          color: focused ? theme.colors.primary : theme.colors.onBackground,
          fontFamily: focused ? 'DMSans-Bold' : 'DMSans-Medium',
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
  const visibility = useLFAStore(state => state.visibility);
  const selectedModule = useModuleStore(state => state.selectedModule);
  const moduleConfig = useSelectedModuleConfig();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const tabBarHeight =
    verticalScale(55) +
    (insets.bottom === 0 ? verticalScale(15) : insets.bottom);

  useEffect(() => {
    if (moduleConfig.state === 'locked') {
      navigation.navigate('LockScreen', {
        title: moduleConfig.label,
        subtitle: moduleConfig.lockMessage,
      });
    }
  }, [moduleConfig, navigation]);

  const shouldShowLFA = useMemo(() => {
    if (selectedModule === 'LFA') return true;
    if (visibility === 'hidden') return false;
    if (visibility === 'signalOnly') return selectedModule === 'Terminal';
    return true;
  }, [selectedModule, visibility]);

  // Memoize screen components to prevent re-renders
  const MainScreen = useMemo(
    () => getMainScreenComponent(selectedModule),
    [selectedModule],
  );
  const ProScreen = useMemo(
    () => getProScreenComponent(selectedModule),
    [selectedModule],
  );

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        initialRouteName="ModuleMain"
        backBehavior="history"
        screenOptions={{
          tabBarStyle: {
            backgroundColor: theme.colors.surface,
            height: tabBarHeight,
            borderTopWidth: 0,
            paddingBottom: Platform.select({
              android: insets.bottom === 0 ? verticalScale(15) : insets.bottom,
              ios: insets.bottom,
            }),
          },
          tabBarItemStyle: {
            justifyContent: 'center',
            alignItems: 'center',
          },
          tabBarLabelPosition: 'beside-icon', // Forces vertical centering for text-only tabs
          headerShown: true,
          header: props => <TabBarHeader {...props} />,
        }}
      >
        <Tab.Screen
          name="Signal"
          component={SignalScreen}
          options={{
            headerTitle: 'Signal',
            tabBarLabel: ({ focused }) => (
              <TabLabel focused={focused}>Signal</TabLabel>
            ),
            tabBarIcon: () => null,
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              if (nav.isFocused()) {
                e.preventDefault();
                triggerFullRefresh('Signal');
              }
            },
          })}
        />

        <Tab.Screen
          name="ModuleMain"
          component={MainScreen}
          options={{
            headerTitle: moduleConfig.label,
            tabBarLabel: ({ focused }) => (
              <TabLabel focused={focused}>{moduleConfig.label}</TabLabel>
            ),
            tabBarIcon: () => null,
            // Removed custom tabBarButton as per user request
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              if (nav.isFocused()) {
                e.preventDefault();
                triggerFullRefresh(selectedModule);
              }
            },
            tabLongPress: _e => {
              setIsMenuOpen(true);
            },
          })}
        />

        {/* Right Tab - Pro Mode */}
        <Tab.Screen
          name="ModulePro"
          component={ProScreen}
          options={{
            headerTitle: 'Pro',
            tabBarLabel: ({ focused }) => (
              <TabLabel focused={focused}>Pro</TabLabel>
            ),
            tabBarIcon: () => null,
          }}
        />

        {/* Hidden tabs */}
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
      {shouldShowLFA && <LFA />}

      {/* Module Selection Menu (Modal) */}
      <ModuleSelectionMenu
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        tabBarHeight={tabBarHeight}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: moderateScale(11),
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
});

export default TerminalNavigator;
