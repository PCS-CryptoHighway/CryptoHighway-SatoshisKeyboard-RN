/**
 * ORDER HUB durumu — iOS `OrdersViewModel` + `SaluteStore` aynası (A-20).
 *
 * Okuma ritmi iOS'unki: ekran açılınca, son okumadan 45 sn geçtiyse
 * (`fetchIfStale`). Saat yoklaması yok (react-query'nin 3 dk varsayılanı
 * bu sorgularda kapalı).
 *
 * SALUTE: sayı ve kota YALNIZ sunucunun döndüğü değerden güncellenir —
 * iyimser artırma yok ("dolu alan ≠ doğru değer"). `SALUTE_NO_QUOTA`
 * reddi "sunucu düştü" ile aynı sessizliğe girmez: kota sıfırlanır, SEBEP
 * yazılır, akış yeniden okunur.
 */
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { his } from '../../../kabuk/his';
import { LoncaHatasi } from '../servis/istek';
import { ordersServisi } from '../servis/orders';
import type { OrderStandings, SaluteFeed, SaluteFeedYaniti, SaluteSonucu } from '../servis/tipler';
import { kotaSatiri } from './hesap';

export const ORDERS_ANAHTAR = {
  standings: ['lonca', 'orders', 'standings'] as const,
  akis: ['lonca', 'orders', 'akis'] as const,
};

/** iOS `fetchIfStale` / `loadIfStale` eşiği. */
export const TAZE_SN = 45;

const SORGU = { staleTime: TAZE_SN * 1000, refetchInterval: false as const, refetchOnWindowFocus: false, retry: false };

/** iOS `checkVictory` anahtarı — aynı ad (`@AppStorage("orderWinCelebrated")`). */
export const ZAFER_ANAHTARI = 'orderWinCelebrated';

export const useOrderStandings = () =>
  useQuery<OrderStandings>({ queryKey: ORDERS_ANAHTAR.standings, queryFn: ordersServisi.standings, ...SORGU });

/**
 * Convergence zaferi — Order'ın kazandı ve bu hafta KUTLANMADIYSA bir kez.
 * ⚠ iOS töreni global başarı katmanında gösterir ve hub dışından da tetikler
 * (`OrdersViewModel.shared`). Android'de global başarı katmanı yok; tören
 * hub'ın içinde, aynı anahtar ve aynı "haftada bir" kuralıyla.
 */
export const useZaferToreni = (s: OrderStandings | undefined) => {
  const [toren, setToren] = useState<{ weekKey: string; order: string } | null>(null);
  const win = s?.available ? s.lastWin : null;
  useEffect(() => {
    if (!win) return;
    let iptal = false;
    (async () => {
      let kutlanan: string | null = null;
      try {
        kutlanan = await AsyncStorage.getItem(ZAFER_ANAHTARI);
      } catch {}
      if (iptal || kutlanan === win.weekKey) return;
      try {
        await AsyncStorage.setItem(ZAFER_ANAHTARI, win.weekKey);
      } catch {}
      if (!iptal) setToren({ weekKey: win.weekKey, order: win.order });
    })();
    return () => {
      iptal = true;
    };
  }, [win]);
  return { toren, kapat: () => setToren(null) };
};

export type SaluteDurumu = {
  yuklendi: boolean;
  ogeler: SaluteFeed['items'];
  kalan: number;
  tavan: number;
  lfaKosusu: number;
  tanik: number;
  bekleyen: Set<string>;
  /** Reddin SEBEBİ — ölü buton yerine neden kapalı olduğunu söyler. */
  ret: string | null;
  selamla: (id: string) => void;
};

export const useSalute = (): SaluteDurumu => {
  const qc = useQueryClient();
  const akis = useQuery<SaluteFeedYaniti>({ queryKey: ORDERS_ANAHTAR.akis, queryFn: ordersServisi.akis, ...SORGU });
  const [bekleyen, setBekleyen] = useState<Set<string>>(new Set());
  const [kotaReddi, setKotaReddi] = useState(false);

  const feed = akis.data?.feed;
  // Yeni akış gelince yerel ret bayrağı sunucunun kalanına bırakılır.
  useEffect(() => setKotaReddi(false), [akis.dataUpdatedAt]);

  const selam = useMutation<SaluteSonucu, unknown, string>({
    mutationFn: id => ordersServisi.selamla(id),
    onMutate: id => setBekleyen(b => new Set(b).add(id)),
    onSettled: (_v, _e, id) =>
      setBekleyen(b => {
        const y = new Set(b);
        y.delete(id);
        return y;
      }),
    onSuccess: d => {
      // Sunucunun döndüğü sayıyla değiştir — istemci sayı UYDURMAZ.
      qc.setQueryData<SaluteFeedYaniti>(ORDERS_ANAHTAR.akis, eski =>
        eski?.feed
          ? {
              ...eski,
              feed: {
                ...eski.feed,
                allowance: d.allowance,
                items: eski.feed.items.map(o =>
                  o.id === d.feedEventId ? { ...o, salutes: d.salutes, saluted: d.saluted } : o,
                ),
              },
            }
          : eski,
      );
    },
    onError: e => {
      if (e instanceof LoncaHatasi && e.kod === 'SALUTE_NO_QUOTA') {
        setKotaReddi(true);
        qc.invalidateQueries({ queryKey: ORDERS_ANAHTAR.akis });
      }
    },
  });

  const kalan = kotaReddi ? 0 : feed?.allowance.remaining ?? 0;
  const lfaKosusu = feed?.allowance.lfaRunsToday ?? 0;
  return {
    // Canlı uç gelmezse standings akışı AYNEN kalır (iOS: sessiz düşüş, boş flaş yok).
    yuklendi: !!feed,
    ogeler: feed?.items ?? [],
    kalan,
    tavan: feed?.allowance.cap ?? 0,
    lfaKosusu,
    tanik: feed?.witnessed ?? 0,
    bekleyen,
    ret: feed && kalan <= 0 ? kotaSatiri(lfaKosusu) : null,
    selamla: id => {
      if (bekleyen.has(id)) return;
      his('light');
      selam.mutate(id);
    },
  };
};
