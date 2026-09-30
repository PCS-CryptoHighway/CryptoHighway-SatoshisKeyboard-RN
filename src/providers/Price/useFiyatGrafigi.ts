/**
 * Grafik verisi (A-2): geçmiş `/market/chart`tan, canlı uç WS deposundan.
 * 1.3'ün `useBinanceChart`ının yerine (Binance REST + kline soketi).
 *
 * Sunucuda sayfalama yok (tick geçmişi 10 dk/2 sa/7 gün, uzun aralık
 * CoinGecko 365 gün); "daha eskisini yükle" bu yüzden yoktur.
 */
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PazarAraligi, canliKovaSn } from './araliklar';
import { grafikGetir } from './pazarIstemcisi';
import { GrafikNoktasi, canliNoktaUygula, veridenKovaSn } from './grafikVerisi';
import { fiyatDeposu, FiyatDurumu } from './fiyatDeposu';
import { tabanSembol } from './sembol';

export type FiyatGrafigiSonucu = {
  sembol: string | null;
  noktalar: GrafikNoktasi[];
  /** Sembol/aralık değişince artar: grafik baştan çizilir. */
  kusak: number;
  yukleniyor: boolean;
  hata: string | null;
  durum: FiyatDurumu;
};

export function useFiyatGrafigi(
  sembol: string | null | undefined,
  aralik: PazarAraligi,
): FiyatGrafigiSonucu {
  const s = tabanSembol(sembol);
  const sorgu = useQuery({
    queryKey: ['pazar', 'chart', s, aralik],
    queryFn: () => grafikGetir(s!, aralik),
    enabled: !!s,
    staleTime: 60_000,
    retry: 2,
  });

  const [noktalar, setNoktalar] = useState<GrafikNoktasi[]>([]);
  const [kusak, setKusak] = useState(0);
  const [durum, setDurum] = useState<FiyatDurumu>(() => fiyatDeposu.oku(s).durum);
  const kovaRef = useRef<number>(60);

  // Geçmiş geldi (ya da sembol/aralık değişti): baştan kur.
  useEffect(() => {
    const gecmis = sorgu.data ?? [];
    kovaRef.current = canliKovaSn(aralik) ?? veridenKovaSn(gecmis);
    setNoktalar(gecmis);
    setKusak(k => k + 1);
  }, [sorgu.data, s, aralik]);

  // Canlı uç: her commit'te son kovayı günceller ya da yeni nokta açar.
  useEffect(() => {
    setDurum(fiyatDeposu.oku(s).durum);
    return fiyatDeposu.abone(s, ani => {
      setDurum(ani.durum);
      if (ani.durum !== 'LIVE' || ani.fiyat === null || ani.zaman === null) return;
      const fiyat = ani.fiyat;
      const zaman = ani.zaman;
      setNoktalar(onceki => canliNoktaUygula(onceki, zaman, fiyat, kovaRef.current));
    });
  }, [s]);

  return {
    sembol: s,
    noktalar,
    kusak,
    yukleniyor: sorgu.isLoading,
    hata: sorgu.error ? String((sorgu.error as Error).message ?? sorgu.error) : null,
    durum,
  };
}
