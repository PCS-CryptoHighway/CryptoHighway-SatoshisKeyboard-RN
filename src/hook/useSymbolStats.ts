import { useMemo } from 'react';
import { formatSmartPrice } from '../utils/formatter';
import { useCanliFiyat, usePazarTickeri } from '../providers/Price/hooks';
import { FiyatDurumu } from '../providers/Price/fiyatDeposu';

export type SymbolStatsData = {
  currentPrice: number;
  formattedPrice: string;
  pnl24hUsd: number;
  pnl24hPercent: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  isFallback: boolean;
  durum: FiyatDurumu;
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
  durum: 'BEKLIYOR',
};

/**
 * Canlı fiyat (Server WS) + 24 sa istatistik (`/market/tickers`) (A-2).
 * 24 sa değişim canlı fiyattan hesaplanır: referans = ticker fiyatı − ticker
 * 24 sa değişimi (24 sa önceki fiyat). İkisinden biri yoksa ekran "-" der.
 */
export function useSymbolStats(symbol?: string | null): SymbolStatsData {
  const ani = useCanliFiyat(symbol);
  const ticker = usePazarTickeri(symbol);

  return useMemo(() => {
    if (ani.durum !== 'LIVE' || ani.fiyat === null || !ticker) {
      return { ...DEFAULT_STATS, durum: ani.durum };
    }
    const referans =
      ticker.priceChange24h !== null ? ticker.currentPrice - ticker.priceChange24h : null;
    const pnl24hUsd = referans !== null ? ani.fiyat - referans : NaN;
    const pnl24hPercent =
      referans !== null && referans > 0 ? (pnl24hUsd / referans) * 100 : NaN;
    if (!Number.isFinite(pnl24hUsd) || !Number.isFinite(pnl24hPercent)) {
      return { ...DEFAULT_STATS, durum: ani.durum };
    }
    return {
      currentPrice: ani.fiyat,
      formattedPrice: formatSmartPrice(ani.fiyat),
      pnl24hUsd,
      pnl24hPercent,
      volume24h: ticker.totalVolume ?? 0,
      high24h: ticker.high24h ?? 0,
      low24h: ticker.low24h ?? 0,
      isFallback: false,
      durum: ani.durum,
    };
  }, [ani.durum, ani.fiyat, ticker]);
}
