import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BinanceCandle,
  BinanceInterval,
  getKlines,
  subscribeToKline,
} from '../services/binance/binance.service';

const FALLBACK_SYMBOL = 'BTCUSDT';
const DEFAULT_LIMIT = 180;

export type UseBinanceChartParams = {
  symbol?: string | null;
  interval: BinanceInterval;
  limit?: number;
};

export type UseBinanceChartResult = {
  symbol: string | null;
  candles: BinanceCandle[];
  isLoading: boolean;
  error: string | null;
};

export const normalizeBinanceSymbol = (symbol?: string | null) => {
  if (!symbol) {
    return null;
  }
  const normalized = symbol.trim().toUpperCase();
  if (!normalized) {
    return null;
  }
  return normalized.endsWith('USDT') ? normalized : `${normalized}USDT`;
};

const updateSeries = (
  prev: BinanceCandle[],
  candle: BinanceCandle,
  limit: number,
) => {
  const idx = prev.findIndex(item => item.openTime === candle.openTime);
  if (idx >= 0) {
    const clone = [...prev];
    clone[idx] = candle;
    return clone;
  }
  const next = [...prev, candle];
  if (limit > 0 && next.length > limit) {
    return next.slice(next.length - limit);
  }
  return next;
};

export const useBinanceChart = ({
  symbol,
  interval,
  limit = DEFAULT_LIMIT,
}: UseBinanceChartParams): UseBinanceChartResult => {
  const normalizedSymbol = useMemo(
    () => normalizeBinanceSymbol(symbol) ?? FALLBACK_SYMBOL,
    [symbol],
  );
  const limitRef = useRef(limit);
  limitRef.current = limit;

  const [candles, setCandles] = useState<BinanceCandle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | undefined;

    setCandles([]);
    setIsLoading(true);
    setError(null);

    const loadInitial = async () => {
      try {
        const initial = await getKlines({
          symbol: normalizedSymbol,
          interval,
          limit: limitRef.current,
        });
        if (isMounted) {
          setCandles(initial);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : 'Unable to load Binance data',
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadInitial();

    try {
      unsubscribe = subscribeToKline({
        symbol: normalizedSymbol,
        interval,
        onMessage: candle => {
          if (!isMounted) {
            return;
          }
          setCandles(prev => updateSeries(prev, candle, limitRef.current));
        },
      });
    } catch (err) {
      if (isMounted) {
        setError(
          err instanceof Error ? err.message : 'Unable to open Binance stream',
        );
      }
    }

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, [normalizedSymbol, interval, limit]);

  return {
    symbol: normalizedSymbol,
    candles,
    isLoading,
    error,
  };
};


