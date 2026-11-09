import {
  NavigationContainer,
  useNavigationContainerRef,
  DarkTheme,
} from '@react-navigation/native';
import RootNavigator from './RootNavigator';
import AppProvider from '../providers/AppProvider';
import { SheetHost } from '../components/Sheet';
import { SkTorenHost } from '../sk/toren/SkTorenHost';
import { WebSocketProvider } from '../providers/WebSocketProvider/WebSocketProvider';
import { NetworkBarrier } from '../components/NetworkBarrier';
import { useSocketToken } from '../hook/useSocketToken';
import { useEffect, useMemo, useRef } from 'react';
import { createUILogger } from '../utils/logger';
import { PnLFeedHandler } from '../components/PnLFeedHandler';
import { PositionsFeedHandler } from '../components/PositionsFeedHandler';
import LfaSoketKoprusu from '../components/LFA/LfaSoketKoprusu';
import DynamicIslandNotification from '../components/DynamicIslandNotification';
import { useAppInfo } from '../hook/app.hook';
import { useAppStore } from '../store/appStore';
import DeviceInfo from 'react-native-device-info';
import Sidebar from '../components/Sidebar';
import ConfettiOverlay from '../components/ConfettiOverlay';
import { COLORS } from '../theme/colors';
import React from 'react';
import { useSeciliDil } from '../localization/i18n';

/**
 * Custom dark navigation theme to prevent white flash during screen transitions.
 * Overrides React Navigation's default white background with the app's dark background.
 */
const appNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.black2,
    card: COLORS.black2,
  },
};

export default function AppNavigator() {
  const seciliDil = useSeciliDil();
  const { token } = useSocketToken();
  const logger = useMemo(() => createUILogger('AppNavigator'), []);
  const navigationRef = useNavigationContainerRef();
  const currentRouteNameRef = useRef<string | null>(null);
  const splashFinished = useAppStore(state => state.splashFinished);
  const setRequiresUpdate = useAppStore(state => state.setRequiresUpdate);
  const setAppInfo = useAppStore(state => state.setAppInfo);

  // App version kontrolü - splash sonrası
  const { data: appInfoData, isLoading: appInfoLoading } = useAppInfo();

  useEffect(() => {
    logger.debug('WebSocket token changed', { hasToken: Boolean(token) });
  }, [logger, token]);

  // Version kontrolü - splash bittikten sonra
  useEffect(() => {
    if (!splashFinished || appInfoLoading || !appInfoData) {
      return;
    }

    const currentVersion = DeviceInfo.getVersion();
    const minVersion = appInfoData.minVersion;

    // Version karşılaştırması (semantic versioning)
    const compareVersions = (v1: string, v2: string): number => {
      const parts1 = v1.split('.').map(Number);
      const parts2 = v2.split('.').map(Number);
      const maxLength = Math.max(parts1.length, parts2.length);

      for (let i = 0; i < maxLength; i++) {
        const part1 = parts1[i] || 0;
        const part2 = parts2[i] || 0;
        if (part1 < part2) return -1;
        if (part1 > part2) return 1;
      }
      return 0;
    };

    const requiresUpdate = compareVersions(currentVersion, minVersion) < 0;

    if (requiresUpdate) {
      logger.warn('App version outdated', {
        currentVersion,
        minVersion,
        currentVersionFromAPI: appInfoData.currentVersion,
      });
      setRequiresUpdate(true);
      setAppInfo({
        minVersion: appInfoData.minVersion,
        currentVersion: appInfoData.currentVersion,
      });
    } else {
      setRequiresUpdate(false);
      setAppInfo(null);
    }
  }, [
    splashFinished,
    appInfoLoading,
    appInfoData,
    setRequiresUpdate,
    setAppInfo,
    logger,
  ]);

  return (
    <AppProvider>
      <WebSocketProvider token={token}>
        <NetworkBarrier />
        <DynamicIslandNotification />
        <PnLFeedHandler />
        <PositionsFeedHandler />
        <LfaSoketKoprusu />
        <NavigationContainer
          ref={navigationRef}
          theme={appNavigationTheme}
          onReady={() => {
            const routeName = navigationRef.getCurrentRoute()?.name ?? null;
            currentRouteNameRef.current = routeName;
            logger.info('Navigation ready', { initialRoute: routeName });
          }}
          onStateChange={() => {
            const nextRoute = navigationRef.getCurrentRoute()?.name;
            if (!nextRoute || nextRoute === currentRouteNameRef.current) {
              return;
            }
            logger.info('Route change', {
              from: currentRouteNameRef.current,
              to: nextRoute,
            });
            currentRouteNameRef.current = nextRoute;
          }}
        >
          <React.Fragment key={seciliDil}>
            <RootNavigator />
            <Sidebar />
          </React.Fragment>
        </NavigationContainer>
        <SheetHost />
        {/* Tek küresel tören host'u (iOS AchievementCelebrationHost) — sheet'lerin üstünde. */}
        <SkTorenHost />
        <ConfettiOverlay />
      </WebSocketProvider>
    </AppProvider>
  );
}
