import NetInfo from '@react-native-community/netinfo';
import {
  QueryClient,
  QueryClientProvider,
  focusManager,
  onlineManager,
} from '@tanstack/react-query';
import React from 'react';
import { AppState, AppStateStatus } from 'react-native';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 3,
      refetchInterval: 1000 * 60 * 3,
      refetchIntervalInBackground: false,
      retry: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
    },
  },
});

onlineManager.setEventListener(setOnline => {
  return NetInfo.addEventListener(state => {
    setOnline(!!state.isConnected);
  });
});

function onAppStateChange(status: AppStateStatus) {
  if (status === 'active') {
    focusManager.setFocused(true);
  }
}
AppState.addEventListener('change', onAppStateChange);

// Sayfa bazlı query key'leri - her sayfa için hangi query'lerin invalidate edileceği
// Hook'lardan alınan query key'ler:
// - signal.hook.ts: ['signal', 'current']
// - market.hook.ts: ['market-feed'], ['orders', 'pending']
// - terminal.hook.ts: ['caravan-items'], ['storeItems'], ['top-ups']
// - leaderboard.hook.ts: ['leaderboard']
// - profile.hook.ts: ['profile'], ['wallet']
// - inventory.hook.ts: ['user-items']
// - favorite.hook.ts: ['favorites']
// - game.hook.ts: ['games']
export const SCREEN_QUERY_KEYS: Record<string, string[][]> = {
  Market: [['market-feed'], ['wallet'], ['favorites'], ['wallet']],
  Terminal: [['caravan-items'], ['storeItems'], ['top-ups'], ['wallet']],
  Signal: [['signal', 'current'], ['signal', 'positions'], ['wallet']],
  Leaderboard: [['leaderboard'], ['wallet']],
  Profile: [['profile'], ['wallet'], ['user-items']],
  Friends: [['friends'], ['friendRequests'], ['wallet']],
  Notifications: [['notifications'], ['wallet']],
  Game: [['games'], ['wallet']],
  MineRift: [['games'], ['wallet']],
  MergeFall: [['games'], ['wallet']],
  PVPArena: [['games'], ['wallet']],
};

// Belirli bir sayfanın verilerini yenile (sadece react-query data)
export const refreshScreenData = (screenName: string) => {
  const queryKeys = SCREEN_QUERY_KEYS[screenName];
  if (queryKeys) {
    queryKeys.forEach(key => {
      queryClient.invalidateQueries({ queryKey: key });
    });
  }
};

export const ReactQueryProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
