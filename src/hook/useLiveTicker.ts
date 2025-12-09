import { useEffect, useMemo, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  BinanceMiniTicker,
  subscribeToMiniTicker,
} from '../services/binance/binance.service';

export type LiveTickerData = {
  price: number;
  formattedPrice: string;
  changePercent: number;
  isFallback: boolean;
};

const FALLBACK_TICKER: LiveTickerData = {
  price: 0,
  formattedPrice: '...',
  changePercent: 0,
  isFallback: true,
};

type Listener = (data: LiveTickerData) => void;

type RegistryEntry = {
  listeners: Set<Listener>;
  lastValue: LiveTickerData;
  unsubscribeStream?: () => void;
};

const registry = new Map<string, RegistryEntry>();
let appStateSubscription: { remove: () => void } | null = null;
let currentAppState: AppStateStatus = AppState.currentState;

const normalizeSymbol = (symbol?: string | null): string | null => {
  if (!symbol) return null;
  const upper = symbol.trim().toUpperCase();
  return upper.endsWith('USDT') ? upper : `${upper}USDT`;
};

const notifyListeners = (symbol: string, data: LiveTickerData) => {
  const entry = registry.get(symbol);
  if (!entry) return;

  entry.lastValue = data;
  entry.listeners.forEach(listener => listener(data));
};

const startStreamForSymbol = (symbol: string) => {
  try {
    return subscribeToMiniTicker({
      symbol,
      onMessage: (ticker: BinanceMiniTicker) => {
        notifyListeners(symbol, {
          price: ticker.close,
          formattedPrice: ticker.formattedPrice,
          changePercent: ticker.changePercent,
          isFallback: false,
        });
      },
      onError: () => {
        const entry = registry.get(symbol);
        const lastKnownData = entry?.lastValue || FALLBACK_TICKER;

        notifyListeners(symbol, {
          ...lastKnownData,
          isFallback: true,
        });
      },
    });
  } catch (error) {
    notifyListeners(symbol, FALLBACK_TICKER);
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

const registerListener = (symbol: string, listener: Listener) => {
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
      lastValue: FALLBACK_TICKER,
    };
    registry.set(symbol, entry);
    entry.unsubscribeStream = startStreamForSymbol(symbol);
  }

  entry.listeners.add(listener);
  listener(entry.lastValue);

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
};

export const useLiveTicker = (symbol?: string | null) => {
  const normalizedSymbol = useMemo(() => normalizeSymbol(symbol), [symbol]);
  const [ticker, setTicker] = useState<LiveTickerData>(FALLBACK_TICKER);

  useEffect(() => {
    if (!normalizedSymbol) {
      setTicker(FALLBACK_TICKER);
      return;
    }
    const unsubscribe = registerListener(normalizedSymbol, setTicker);
    return unsubscribe;
  }, [normalizedSymbol]);

  return ticker;
};

export const useLiveTickerBatch = (symbols: string[]) => {
  const normalizedSymbols = useMemo(() => {
    const unique = new Set<string>();
    symbols.forEach(s => {
      const n = normalizeSymbol(s);
      if (n) unique.add(n);
    });
    return Array.from(unique);
  }, [symbols]);

  const [tickers, setTickers] = useState<Record<string, LiveTickerData>>({});

  useEffect(() => {
    if (normalizedSymbols.length === 0) {
      setTickers({});
      return;
    }
    const unsubscribes: (() => void)[] = [];
    normalizedSymbols.forEach(sym => {
      const unsub = registerListener(sym, data => {
        setTickers(prev => ({
          ...prev,
          [sym]: data,
        }));
      });
      unsubscribes.push(unsub);
    });

    return () => {
      unsubscribes.forEach(u => u());
    };
  }, [normalizedSymbols]);

  return tickers;
};
