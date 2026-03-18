import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  BinanceCandle,
  BinanceInterval,
  getKlines,
  subscribeToKline,
} from '../services/binance/binance.service';

const FALLBACK_SYMBOL = 'BTCUSDT';
const DEFAULT_LIMIT = 180;
const PAGINATION_BATCH = 1000;

export type UseBinanceChartParams = {
  symbol?: string | null;
  interval: BinanceInterval;
  limit?: number;
};

export type UseBinanceChartResult = {
  symbol: string | null;
  candles: BinanceCandle[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
  hasMore: boolean;
};

export const normalizeBinanceSymbol = (symbol?: string | null) => {
  if (!symbol) return null;
  const normalized = symbol.trim().toUpperCase();
  if (!normalized) return null;
  return normalized.endsWith('USDT') ? normalized : `${normalized}USDT`;
};

const updateSeries = (
  prev: BinanceCandle[],
  candle: BinanceCandle,
): BinanceCandle[] => {
  const idx = prev.findIndex(item => item.openTime === candle.openTime);
  if (idx >= 0) {
    const clone = [...prev];
    clone[idx] = candle;
    return clone;
  }
  return [...prev, candle];
};

const prependCandles = (
  existing: BinanceCandle[],
  older: BinanceCandle[],
): BinanceCandle[] => {
  if (older.length === 0) return existing;
  if (existing.length === 0) return older;

  const existingTimes = new Set(existing.map(c => c.openTime));
  const uniqueOlder = older.filter(c => !existingTimes.has(c.openTime));

  const merged = [...uniqueOlder, ...existing];
  return merged.sort((a, b) => a.openTime - b.openTime);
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

  const [candles, setCandles] = useState<BinanceCandle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const generationRef = useRef(0);
  const candlesRef = useRef<BinanceCandle[]>([]);
  candlesRef.current = candles;

  useEffect(() => {
    if (!interval) return;

    const gen = ++generationRef.current;
    let unsubscribe: (() => void) | undefined;

    setCandles([]);
    setIsLoading(true);
    setError(null);
    setHasMore(true);

    const MAX_RETRIES = 3;
    const RETRY_DELAY_MS = 1500;

    const fetchWithRetry = async (retryCount = 0): Promise<void> => {
      try {
        const initial = await getKlines({
          symbol: normalizedSymbol,
          interval,
          limit,
        });

        if (gen !== generationRef.current) return;

        const sorted = initial.sort((a, b) => a.openTime - b.openTime);
        setCandles(sorted);
        setHasMore(sorted.length >= limit);
      } catch (err) {
        if (gen !== generationRef.current) return;

        if (retryCount < MAX_RETRIES) {
          await new Promise<void>(resolve => {
            setTimeout(() => resolve(), RETRY_DELAY_MS * (retryCount + 1));
          });
          return fetchWithRetry(retryCount + 1);
        }

        setError(
          err instanceof Error ? err.message : 'Unable to load Binance data',
        );
      }
    };

    const loadInitial = async () => {
      try {
        await fetchWithRetry();
      } finally {
        if (gen === generationRef.current) {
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
          if (gen !== generationRef.current) return;
          setCandles(prev => updateSeries(prev, candle));
        },
        onError: err => {
          console.warn('Kline stream error:', err.message);
        },
      });
    } catch (err) {
      console.warn('Failed to subscribe to kline stream:', err);
    }

    return () => {
      unsubscribe?.();
    };
  }, [normalizedSymbol, interval, limit]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore || candlesRef.current.length === 0) return;

    const gen = generationRef.current;
    setIsLoadingMore(true);

    const MAX_RETRIES = 3;
    const RETRY_DELAY_MS = 1500;

    const attempt = async (retryCount: number): Promise<void> => {
      try {
        const oldestCandle = candlesRef.current[0];
        const endTime = oldestCandle.openTime - 1;

        const olderCandles = await getKlines({
          symbol: normalizedSymbol,
          interval,
          limit: PAGINATION_BATCH,
          endTime,
        });

        if (gen !== generationRef.current) return;

        if (olderCandles.length === 0) {
          setHasMore(false);
        } else {
          setCandles(prev => prependCandles(prev, olderCandles));
          setHasMore(olderCandles.length >= PAGINATION_BATCH);
        }
      } catch (err) {
        if (gen !== generationRef.current) return;

        if (retryCount < MAX_RETRIES) {
          await new Promise<void>(resolve => {
            setTimeout(() => resolve(), RETRY_DELAY_MS * (retryCount + 1));
          });
          return attempt(retryCount + 1);
        }

        console.warn('Failed to load more candles after retries:', err);
      }
    };

    try {
      await attempt(0);
    } finally {
      if (gen === generationRef.current) {
        setIsLoadingMore(false);
      }
    }
  }, [normalizedSymbol, interval, isLoadingMore, hasMore]);

  return {
    symbol: normalizedSymbol,
    candles,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
    hasMore,
  };
};
