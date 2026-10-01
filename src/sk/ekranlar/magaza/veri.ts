/**
 * Mağazanın veri kancaları (A-16) — `servis.ts`in okumaları react-query'de.
 *
 * Anahtarlar `['sk-magaza', …]` altında; cüzdan/envanter anahtarlarına yalnız
 * TESLİMDEN SONRA dokunulur (`useTeslimSonrasiTazele`) — hedef listesi A-2'nin
 * `sk:wallet` dürtüsünün KENDİSİ (`cuzdanSorgulari`, tek kaynak): bayatlat,
 * REST yeniden okusun; sayı uydurulmaz.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useUserItems } from '../../../hook/inventory/inventory.hook';
import { useAuthStore } from '../../../store/authStore';
import { cuzdanSorgulari } from '../../../providers/WebSocketProvider/cuzdanDurtusu';
import {
  h2oKapisi,
  kurucuTeklifi,
  paketKatalogu,
  siraDurumu,
  topuplar,
  vipDurumu,
  type Okuma,
} from './servis';
import type { SiraDurumu, VipDurumu } from './sozlesme';

const ANAHTAR = 'sk-magaza';
/** iOS `fetchIfStale` eşiği (60 sn) — sekmeye her dönüşte ağa çıkılmaz. */
const TAZE_MS = 60_000;

const useOkuma = <T>(ad: string, uid: string | undefined, is: () => Promise<Okuma<T>>, ek: unknown[] = []) =>
  useQuery({
    queryKey: [ANAHTAR, ad, uid, ...ek],
    queryFn: is,
    enabled: !!uid,
    staleTime: TAZE_MS,
    retry: false,
  });

export const useGoldKademeleri = () => {
  const uid = useAuthStore(s => s.user?.uid);
  return useOkuma('topup', uid, () => topuplar('GOLD'), ['GOLD']);
};

export const useH2oKademeleri = () => {
  const uid = useAuthStore(s => s.user?.uid);
  return useOkuma('topup', uid, () => topuplar('H2O'), ['H2O']);
};

/** H2O kapısı — her mağaza açılışında taze (staleTime 0); para kapısı önbellekten okunmaz. */
export const useH2oKapisi = () => {
  const uid = useAuthStore(s => s.user?.uid);
  return useQuery({
    queryKey: [ANAHTAR, 'h2o-kapi', uid],
    queryFn: h2oKapisi,
    enabled: !!uid,
    staleTime: 0,
    retry: false,
  });
};

export const usePaketKatalogu = () => {
  const uid = useAuthStore(s => s.user?.uid);
  return useOkuma('katalog', uid, paketKatalogu);
};

export const useKurucuTeklifi = () => {
  const uid = useAuthStore(s => s.user?.uid);
  return useOkuma('kurucu', uid, kurucuTeklifi);
};

/** VIP kartı yalnız sunucu `available:true` derse çizilir (iOS FAZ-5 karanlık kuralı). */
export const useVipDurumu = (): VipDurumu | null => {
  const uid = useAuthStore(s => s.user?.uid);
  const q = useOkuma('vip', uid, vipDurumu);
  return q.data?.durum === 'tamam' ? q.data.veri : null;
};

/** Order sırası — yalnız `available` ise anlam taşır; okunamadıysa null (sinyal yok). */
export const useSiraDurumu = (): SiraDurumu | null => {
  const uid = useAuthStore(s => s.user?.uid);
  const q = useOkuma('sira', uid, siraDurumu);
  return q.data?.durum === 'tamam' ? q.data.veri : null;
};

/**
 * Oyuncunun envanterindeki eşya kodları (iOS `userVM.userItems`). Okunamadıysa
 * `null` → hediye şeridi hepsini "yeni" sayar (iOS'un dürüst varsayılanı).
 */
export const useSahipOlunanEsyalar = (): ReadonlySet<string> | null => {
  const q = useUserItems();
  return useMemo(() => {
    const sayfalar = q.data?.pages;
    if (!sayfalar) return null;
    return new Set(sayfalar.flatMap(p => p.data.map(i => i.itemCode).filter((k): k is string => !!k)));
  }, [q.data]);
};

/** Teslimden sonra: cüzdan + envanter + mağaza okumaları bayatlar (REST yeniden okur). */
export const useTeslimSonrasiTazele = () => {
  const qc = useQueryClient();
  const uid = useAuthStore(s => s.user?.uid);
  return () => {
    if (!uid) return;
    for (const queryKey of [...cuzdanSorgulari(uid), [ANAHTAR]]) qc.invalidateQueries({ queryKey });
  };
};
