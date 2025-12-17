import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import RootNavigator from './RootNavigator';
import AppProvider from '../providers/AppProvider';
import { SheetHost } from '../components/Sheet';
import { WebSocketProvider } from '../providers/WebSocketProvider/WebSocketProvider';
import { useSocketToken } from '../hook/useSocketToken';
import { useEffect, useMemo, useRef } from 'react';
import { createUILogger } from '../utils/logger';
import { PnLFeedHandler } from '../components/PnLFeedHandler';
import { PositionsFeedHandler } from '../components/PositionsFeedHandler';
import DynamicIslandNotification from '../components/DynamicIslandNotification';

export default function AppNavigator() {
  const { token } = useSocketToken();
  const logger = useMemo(() => createUILogger('AppNavigator'), []);
  const navigationRef = useNavigationContainerRef();
  const currentRouteNameRef = useRef<string | null>(null);

  useEffect(() => {
    logger.debug('WebSocket token changed', { hasToken: Boolean(token) });
  }, [logger, token]);

  return (
    <AppProvider>
      <WebSocketProvider token={token}>
        <DynamicIslandNotification />
        <PnLFeedHandler />
        <PositionsFeedHandler />
        <NavigationContainer
          ref={navigationRef}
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
          <RootNavigator />
        </NavigationContainer>
        <SheetHost />
      </WebSocketProvider>
    </AppProvider>
  );
}
