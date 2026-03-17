import { AppState, AppStateStatus } from 'react-native';
import { BinanceMiniTicker, subscribeToMiniTicker } from './binance.service';

type TickerListener = (ticker: BinanceMiniTicker) => void;

type RegistryEntry = {
  listeners: Set<TickerListener>;
  lastValue: BinanceMiniTicker | null;
  unsubscribeStream?: () => void;
};

const registry = new Map<string, RegistryEntry>();
let appStateSubscription: { remove: () => void } | null = null;
let currentAppState: AppStateStatus = AppState.currentState;

export const normalizeSymbol = (symbol?: string | null): string | null => {
  if (!symbol) return null;
  const upper = symbol.trim().toUpperCase();
  return upper.endsWith('USDT') ? upper : `${upper}USDT`;
};

const notifyListeners = (symbol: string, ticker: BinanceMiniTicker) => {
  const entry = registry.get(symbol);
  if (!entry) return;

  entry.lastValue = ticker;
  entry.listeners.forEach(listener => listener(ticker));
};

const startStreamForSymbol = (symbol: string) => {
  try {
    return subscribeToMiniTicker({
      symbol,
      onMessage: (ticker: BinanceMiniTicker) => {
        notifyListeners(symbol, ticker);
      },
      onError: () => {
        const entry = registry.get(symbol);
        if (entry?.lastValue) {
          notifyListeners(symbol, { ...entry.lastValue });
        }
      },
    });
  } catch {
    return undefined;
  }
};

const handleAppStateChange = (nextAppState: AppStateStatus) => {
  if (
    currentAppState.match(/inactive|background/) &&
    nextAppState === 'active'
  ) {
    registry.forEach((entry, symbol) => {
      if (entry.listeners.size > 0) {
        entry.unsubscribeStream?.();
        entry.unsubscribeStream = startStreamForSymbol(symbol);
      }
    });
  }
  currentAppState = nextAppState;
};

/**
 * Subscribe to full Binance mini ticker for a symbol.
 * One WebSocket per symbol, shared across all subscribers.
 */
export function subscribeToMiniTickerFull(
  symbol: string,
  listener: TickerListener,
): () => void {
  if (!appStateSubscription) {
    appStateSubscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
  }

  let entry = registry.get(symbol);

  if (!entry) {
    entry = {
      listeners: new Set(),
      lastValue: null,
    };
    registry.set(symbol, entry);
    entry.unsubscribeStream = startStreamForSymbol(symbol);
  }

  entry.listeners.add(listener);
  if (entry.lastValue) {
    listener(entry.lastValue);
  }

  return () => {
    const currentEntry = registry.get(symbol);
    if (!currentEntry) return;

    currentEntry.listeners.delete(listener);

    if (currentEntry.listeners.size === 0) {
      currentEntry.unsubscribeStream?.();
      registry.delete(symbol);
    }

    if (registry.size === 0 && appStateSubscription) {
      appStateSubscription.remove();
      appStateSubscription = null;
    }
  };
}
