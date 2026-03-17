import { useEffect, useMemo, useState } from 'react';
import {
  normalizeSymbol,
  subscribeToMiniTickerFull,
} from '../services/binance/binance.tickerRegistry';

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

const toLiveTickerData = (ticker: {
  close: number;
  formattedPrice: string;
  changePercent: number;
}): LiveTickerData => ({
  price: ticker.close,
  formattedPrice: ticker.formattedPrice,
  changePercent: ticker.changePercent,
  isFallback: false,
});

export const useLiveTicker = (symbol?: string | null) => {
  const normalizedSymbol = useMemo(() => normalizeSymbol(symbol), [symbol]);
  const [ticker, setTicker] = useState<LiveTickerData>(FALLBACK_TICKER);

  useEffect(() => {
    if (!normalizedSymbol) {
      setTicker(FALLBACK_TICKER);
      return;
    }
    const unsubscribe = subscribeToMiniTickerFull(normalizedSymbol, t => {
      setTicker(toLiveTickerData(t));
    });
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
      const unsub = subscribeToMiniTickerFull(sym, t => {
        setTickers(prev => ({
          ...prev,
          [sym]: toLiveTickerData(t),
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
