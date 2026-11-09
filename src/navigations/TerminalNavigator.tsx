import { useTranslation } from 'react-i18next';
import React, { useCallback, useMemo, useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../utils/metrics';
import { Icon } from '../components/Icon';
import { COLORS } from '../theme/colors';
import GlobalHeader from '../components/GlobalHeader';
import ActivityScreen from '../screens/ActivityScreen';
import TerminalScreen from '../screens/TerminalScreen';
import ProScreen from '../screens/ProScreen';
import LFAScreen from '../screens/LFAScreen';
import ProfileNavigator from './ProfileNavigator';
import { triggerFullRefresh } from '../store/refreshStore';
import { TerminalTabParamList } from './types';
import { useTerminalStore } from '../screens/TerminalScreen/store/terminalStore';
import { SidebarAPI } from '../store/sidebarStore';
import { getRefreshScopeForModule } from '../screens/TerminalScreen/services/terminalModule.service';
import { WebView } from 'react-native-webview';
import {
  GizliSekmeSaglayici,
  gorunurMu,
  gorunurSekme,
  type GorunurSekme,
} from './gizliSekme';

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
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const activeModule = useTerminalStore(state => state.activeModule);
  const appViewMode = useTerminalStore(state => state.appViewMode);

  const tabBarHeight =
    verticalScale(56) +
    (insets.bottom === 0 ? verticalScale(10) : insets.bottom);
  
  const globalHeaderHeight = insets.top + verticalScale(52) + 1;

  // X94 (X76 R8): gizli sekmede (LFA · Profile) alt çubuk geldiğin sekmeyi
  // seçili çizer, geri oraya döner (`gizliSekme.tsx`).
  const [aktifSekme, setAktifSekme] = useState<string>('ModuleMain');
  const [sonGorunur, setSonGorunur] = useState<GorunurSekme>('ModuleMain');
  const secili = gorunurSekme(aktifSekme, sonGorunur);
  const gizliBaglam = useMemo(() => ({ son: sonGorunur }), [sonGorunur]);

  const ActivityLabel = useCallback(
    ({ focused }: { focused: boolean }) => {
      const acik = focused || secili === 'Activity';
      return (
      <TabLabel focused={acik}>{t('sidebar.sections.account.activity')}</TabLabel>
      );
    },
    [t, secili],
  );
  const ActivityIcon = useCallback(
    ({ focused }: { focused: boolean }) => {
      const acik = focused || secili === 'Activity';
      return (
      <Icon
        name="activity-tab"
        size={moderateScale(18)}
        color={acik ? theme.colors.primaryActive : COLORS.white}
        fill="none"
      />
      );
    },
    [theme.colors.primaryActive, secili],
  );
  const ModuleMainLabel = useCallback(
    ({ focused }: { focused: boolean }) => {
      const acik = focused || secili === 'ModuleMain';
      return (
      <TabLabel focused={acik}>Terminal</TabLabel>
      );
    },
    [secili],
  );
  const ModuleMainIcon = useCallback(
    ({ focused }: { focused: boolean }) => {
      const acik = focused || secili === 'ModuleMain';
      return (
      <Icon
        name="terminal-tab"
        size={moderateScale(22)}
        color={acik ? theme.colors.primaryActive : COLORS.white}
        fill="none"
      />
      );
    },
    [theme.colors.primaryActive, secili],
  );
  const ProLabel = useCallback(
    ({ focused }: { focused: boolean }) => {
      const acik = focused || secili === 'ModulePro';
      return (
      <TabLabel focused={acik}>Pro</TabLabel>
      );
    },
    [secili],
  );
  const ProIcon = useCallback(
    ({ focused }: { focused: boolean }) => {
      const acik = focused || secili === 'ModulePro';
      return (
      <Icon
        name="pro"
        size={moderateScale(22)}
        color={acik ? theme.colors.primaryActive : COLORS.white}
        fill="none"
      />
      );
    },
    [theme.colors.primaryActive, secili],
  );
  const renderGlobalHeader = useCallback(
    () => <GlobalHeader />,
    [],
  );

  const refreshCurrentModule = useCallback(() => {
    triggerFullRefresh(getRefreshScopeForModule(activeModule));
  }, [activeModule]);

  return (
    <View style={{ flex: 1 }}>
      {appViewMode === 'web' && (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              top: globalHeaderHeight,
              bottom: tabBarHeight,
              zIndex: 10,
              backgroundColor: theme.colors.background,
            },
          ]}
        >
          <WebView source={{ uri: 'https://cryptohighway.app' }} style={{ flex: 1, backgroundColor: 'transparent' }} />
        </View>
      )}
      <GizliSekmeSaglayici value={gizliBaglam}>
      <Tab.Navigator
        initialRouteName="ModuleMain"
        screenListeners={({ route }) => ({
          focus: () => {
            setAktifSekme(route.name);
            if (gorunurMu(route.name)) setSonGorunur(route.name);
          },
        })}
        backBehavior="initialRoute"
        screenOptions={{
          lazy: true,
          freezeOnBlur: true,
          tabBarStyle: {
            backgroundColor: theme.colors.background2,
            height: tabBarHeight,
            borderTopWidth: 1,
            paddingTop: 1,
            borderColor: COLORS.white5,
          },
          tabBarItemStyle: {
            justifyContent: 'center',
            alignItems: 'center',
          },
          headerShown: true,
          header: renderGlobalHeader,
        }}
      >
        <Tab.Screen
          name="Activity"
          component={ActivityScreen}
          options={{
            tabBarLabel: ActivityLabel,
            tabBarIcon: ActivityIcon,
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              useTerminalStore.getState().setAppViewMode('game');
              if (nav.isFocused()) {
                e.preventDefault();
                SidebarAPI.toggle();
              }
            },
          })}
        />

        <Tab.Screen
          name="ModuleMain"
          component={TerminalScreen}
          options={{
            tabBarLabel: ModuleMainLabel,
            tabBarIcon: ModuleMainIcon,
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              useTerminalStore.getState().setAppViewMode('game');
              if (nav.isFocused()) {
                e.preventDefault();
                // First tap: scroll to top / if at top: refresh
                useTerminalStore.getState().triggerScrollToTop();
              }
            },
          })}
        />

        <Tab.Screen
          name="ModulePro"
          component={ProScreen}
          options={{
            tabBarLabel: ProLabel,
            tabBarIcon: ProIcon,
          }}
          listeners={({ navigation: nav }) => ({
            tabPress: e => {
              useTerminalStore.getState().setAppViewMode('game');
              if (nav.isFocused()) {
                e.preventDefault();
                useTerminalStore.getState().triggerScrollToTop();
              }
            },
          })}
        />

        <Tab.Screen
          name="LFA"
          component={LFAScreen}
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
      </GizliSekmeSaglayici>
    </View>
  );
};

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
    marginTop: verticalScale(4),
  },
});

export default TerminalNavigator;
