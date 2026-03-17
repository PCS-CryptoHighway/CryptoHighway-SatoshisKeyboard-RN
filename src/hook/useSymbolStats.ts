import { useEffect, useMemo, useState } from 'react';
import {
  normalizeSymbol,
  subscribeToMiniTickerFull,
} from '../services/binance/binance.tickerRegistry';

export type SymbolStatsData = {
  currentPrice: number;
  formattedPrice: string;
  pnl24hUsd: number;
  pnl24hPercent: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  isFallback: boolean;
};

const DEFAULT_STATS: SymbolStatsData = {
  currentPrice: 0,
  formattedPrice: '-',
  pnl24hUsd: 0,
  pnl24hPercent: 0,
  volume24h: 0,
  high24h: 0,
  low24h: 0,
  isFallback: true,
};

export function useSymbolStats(symbol?: string | null): SymbolStatsData {
  const normalizedSymbol = useMemo(() => normalizeSymbol(symbol), [symbol]);
  const [stats, setStats] = useState<SymbolStatsData>(DEFAULT_STATS);

  useEffect(() => {
    setStats(DEFAULT_STATS);

    if (!normalizedSymbol) return;

    const unsubscribe = subscribeToMiniTickerFull(normalizedSymbol, ticker => {
      const pnl24hUsd = ticker.close - ticker.open;
      setStats({
        currentPrice: ticker.close,
        formattedPrice: ticker.formattedPrice,
        pnl24hUsd,
        pnl24hPercent: ticker.changePercent,
        volume24h: ticker.quoteVolume,
        high24h: ticker.high,
        low24h: ticker.low,
        isFallback: false,
      });
    });

    return unsubscribe;
  }, [normalizedSymbol]);

  return stats;
}
