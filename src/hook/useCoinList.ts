import { useMemo } from 'react';
import { usePazarTickerlari } from '../providers/Price/hooks';
import { PazarTicker } from '../providers/Price/pazarIstemcisi';

interface UseListCoinProps {
  searchQuery: string;
  /** 1.3 Binance'in bütün USDT çiftlerini sayfalıyordu; liste artık sunucunun
   *  ilan ettiği coin kümesi (Server `coin-kapsami.ts`), sayfalama yok. */
  limit?: number;
}

/** Coin listesi = Server `/market/tickers` (ilan edilen kapsam), hacme göre. */
export function useListCoin({ searchQuery }: UseListCoinProps) {
  const sorgu = usePazarTickerlari();
  const aranan = searchQuery.trim().toUpperCase();

  const list: PazarTicker[] = useMemo(() => {
    const hepsi = [...(sorgu.data ?? [])].sort(
      (a, b) => (b.totalVolume ?? 0) - (a.totalVolume ?? 0),
    );
    if (!aranan) return hepsi;
    return hepsi.filter(
      t => t.symbol.includes(aranan) || t.name.toUpperCase().includes(aranan),
    );
  }, [sorgu.data, aranan]);

  return {
    list,
    isLoading: sorgu.isLoading,
    isFetchingNextPage: false,
    hasNextPage: false,
    fetchNextPage: async () => {},
    refetch: sorgu.refetch,
    isError: sorgu.isError,
  };
}
