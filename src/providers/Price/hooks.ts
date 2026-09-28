/**
 * Fiyat hook'larının ortak tabanı (A-2): canlı fiyat WS deposundan, 24 sa
 * istatistik `/market/tickers`ten (iOS `PriceTickService` ile aynı uç).
 */
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fiyatDeposu, FiyatAni } from './fiyatDeposu';
import { tickerlariGetir, PazarTicker } from './pazarIstemcisi';
import { tabanSembol } from './sembol';

/** Sunucu önbelleği 30 sn; daha sık sormak yeni veri getirmez. */
const TICKER_YENILEME_MS = 30_000;

export const PAZAR_TICKER_ANAHTARI = ['pazar', 'tickers'] as const;

export function usePazarTickerlari() {
  return useQuery<PazarTicker[]>({
    queryKey: PAZAR_TICKER_ANAHTARI,
    queryFn: () => tickerlariGetir(),
    refetchInterval: TICKER_YENILEME_MS,
    staleTime: TICKER_YENILEME_MS - 5_000,
  });
}

export function usePazarTickeri(sembol?: string | null): PazarTicker | null {
  const { data } = usePazarTickerlari();
  const s = tabanSembol(sembol);
  return (s && data?.find(t => t.symbol === s)) || null;
}

/** Sembolün canlı anı; yalnız o sembol değişince yeniden çizer. */
export function useCanliFiyat(sembol?: string | null): FiyatAni {
  const [ani, setAni] = useState<FiyatAni>(() => fiyatDeposu.oku(sembol));
  useEffect(() => {
    setAni(fiyatDeposu.oku(sembol));
    return fiyatDeposu.abone(sembol, setAni);
  }, [sembol]);
  return ani;
}
