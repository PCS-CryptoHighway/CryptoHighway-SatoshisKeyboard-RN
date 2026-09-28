import { useMemo } from 'react';
import { formatSmartPrice } from '../utils/formatter';
import { useCanliFiyat, usePazarTickeri } from '../providers/Price/hooks';
import { FiyatDurumu } from '../providers/Price/fiyatDeposu';
import { PazarTicker } from '../providers/Price/pazarIstemcisi';

/**
 * Canlı fiyat — tek kaynak Server WS `market:price_update` (A-2). 1.3 her
 * sembol için Binance'e ayrı soket açıyordu.
 *
 * `isFallback` = gösterilecek canlı sayı YOK (bekleniyor ya da OFFLINE).
 * OFFLINE'da `formattedPrice` "OFFLINE"dır, `price` 0; eski sayı gösterilmez.
 * `changePercent` 24 sa istatistik gelmediyse NaN (uydurma 0 yok).
 * (1.3'ün `useLiveTickerBatch`i hiçbir yerden çağrılmıyordu; taşınmadı.)
 */
export type LiveTickerData = {
  price: number;
  formattedPrice: string;
  changePercent: number;
  isFallback: boolean;
  durum: FiyatDurumu;
};

export const OFFLINE_ETIKETI = 'OFFLINE';

const tickerVerisi = (
  fiyat: number | null,
  durum: FiyatDurumu,
  ticker: PazarTicker | null | undefined,
): LiveTickerData => {
  if (durum !== 'LIVE' || fiyat === null) {
    return {
      price: 0,
      formattedPrice: durum === 'OFFLINE' ? OFFLINE_ETIKETI : '...',
      changePercent: NaN,
      isFallback: true,
      durum,
    };
  }
  return {
    price: fiyat,
    formattedPrice: formatSmartPrice(fiyat),
    changePercent: ticker?.priceChangePercentage24h ?? NaN,
    isFallback: false,
    durum,
  };
};

export const useLiveTicker = (symbol?: string | null): LiveTickerData => {
  const ani = useCanliFiyat(symbol);
  const ticker = usePazarTickeri(symbol);
  return useMemo(
    () => tickerVerisi(ani.fiyat, ani.durum, ticker),
    [ani.fiyat, ani.durum, ticker],
  );
};
