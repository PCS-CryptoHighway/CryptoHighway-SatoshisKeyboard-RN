import { useEffect, useMemo, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  BinanceMiniTicker,
  subscribeToMiniTicker,
} from '../services/binance/binance.service';

type LiveTickerData = {
  price: number;
  priceString: string; // Orijinal Binance string formatı
  changePercent: number;
  isFallback: boolean;
};

const FALLBACK_PRICE = 111111;
const FALLBACK_TICKER: LiveTickerData = {
  price: FALLBACK_PRICE,
  priceString: '',
  changePercent: 0,
  isFallback: true,
};

type Listener = (data: LiveTickerData) => void;

type SymbolEntry = {
  listeners: Set<Listener>;
  lastValue: LiveTickerData;
  unsubscribe?: () => void;
};

const registry = new Map<string, SymbolEntry>();

// AppState listener - uygulama foreground'a geldiğinde tüm bağlantıları yeniden başlat
let appStateListener: (() => void) | null = null;
let currentAppState: AppStateStatus = AppState.currentState;

const reconnectAllStreams = () => {
  const symbols = Array.from(registry.keys());
  symbols.forEach(symbol => {
    const entry = registry.get(symbol);
    if (entry && entry.listeners.size > 0) {
      // Eski bağlantıyı kapat
      entry.unsubscribe?.();
      // Yeni bağlantı başlat
      entry.unsubscribe = startStream(symbol);
    }
  });
};

const setupAppStateListener = () => {
  if (appStateListener) return; // Zaten kurulmuş

  appStateListener = AppState.addEventListener('change', nextAppState => {
    if (
      currentAppState.match(/inactive|background/) &&
      nextAppState === 'active'
    ) {
      // Uygulama foreground'a geldi, tüm WebSocket bağlantılarını yeniden başlat
      reconnectAllStreams();
    }
    currentAppState = nextAppState;
  });
};

const normalizeSymbol = (symbol?: string | null) => {
  if (!symbol) return null;
  const normalized = symbol.trim().toUpperCase();
  // Binance API için USDT ekle (eğer yoksa)
  return normalized.endsWith('USDT') ? normalized : `${normalized}USDT`;
};

const emit = (symbol: string, data: LiveTickerData) => {
  const entry = registry.get(symbol);
  if (!entry) return;
  entry.lastValue = data;
  entry.listeners.forEach(listener => {
    listener(data);
  });
};

const startStream = (symbol: string) => {
  try {
    const unsubscribe = subscribeToMiniTicker({
      symbol,
      onMessage: (ticker: BinanceMiniTicker) => {
        emit(symbol, {
          price: ticker.close,
          priceString: ticker.closeString,
          changePercent: ticker.changePercent,
          isFallback: false,
        });
      },
      onError: () => {
        emit(symbol, FALLBACK_TICKER);
      },
    });
    return unsubscribe;
  } catch {
    emit(symbol, FALLBACK_TICKER);
    return undefined;
  }
};

const subscribeSymbol = (symbol: string, listener: Listener) => {
  // İlk subscription'da AppState listener'ı kur
  setupAppStateListener();

  let entry = registry.get(symbol);
  if (!entry) {
    entry = {
      listeners: new Set(),
      lastValue: FALLBACK_TICKER,
    };
    registry.set(symbol, entry);
    entry.unsubscribe = startStream(symbol);
  }

  entry.listeners.add(listener);
  listener(entry.lastValue);

  return () => {
    const currentEntry = registry.get(symbol);
    if (!currentEntry) return;
    currentEntry.listeners.delete(listener);
    if (currentEntry.listeners.size === 0) {
      currentEntry.unsubscribe?.();
      registry.delete(symbol);
    }
  };
};

export const useLiveTicker = (symbol?: string | null) => {
  const normalized = useMemo(() => normalizeSymbol(symbol), [symbol]);
  const [state, setState] = useState<LiveTickerData>(FALLBACK_TICKER);

  useEffect(() => {
    if (!normalized) {
      setState(FALLBACK_TICKER);
      return;
    }
    return subscribeSymbol(normalized, setState);
  }, [normalized]);

  return state;
};

export const useLiveTickerBatch = (symbols: string[]) => {
  const uniqueSymbols = useMemo(() => {
    const set = new Set<string>();
    symbols.forEach(symbol => {
      const normalized = normalizeSymbol(symbol);
      if (normalized) {
        set.add(normalized);
      }
    });
    return Array.from(set).sort();
  }, [symbols]);

  const [state, setState] = useState<Record<string, LiveTickerData>>({});
  const symbolsKey = uniqueSymbols.join('|');

  useEffect(() => {
    if (uniqueSymbols.length === 0) {
      setState({});
      return;
    }

    setState(prev => {
      const next: Record<string, LiveTickerData> = {};
      uniqueSymbols.forEach(symbol => {
        if (prev[symbol]) {
          next[symbol] = prev[symbol];
        }
      });
      return next;
    });

    const unsubs = uniqueSymbols.map(symbol =>
      subscribeSymbol(symbol, data =>
        setState(prev => ({
          ...prev,
          [symbol]: data,
        })),
      ),
    );

    return () => {
      unsubs.forEach(unsub => unsub());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbolsKey]);

  return state;
};
