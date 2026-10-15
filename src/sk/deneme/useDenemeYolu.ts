/**
 * Üst çubuğun deneme kaynağı (Blok 268 · T4): `GET /sk/path` react-query anahtarı
 * `['sk-path', uid]`. Bu anahtarı iki şey bayatlatır, başka hiçbir şey:
 *   1. WS `sk:wallet {reason:'trial'}` (`cuzdanDurtusu.ts`) — deneme başladı / EMBER.
 *   2. TEK zamanlayıcı: sunucunun söylediği bir sonraki an (`next.atMs` · `endsAt`); sunucu satırı
 *      o okumada doğurur. Her an için bir kez; yoklama döngüsü YOK (iOS servisi kuralı).
 * Okunduğu an saklanır: kalan süre `serverNow` farkıyla oyun saatinden sayılır (`gorunum.ts`).
 */
import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { yolOku, type DenemeDurumu, type IlerlemeHali, type YolDurumu } from '../../services/skIlerleme/skIlerleme.service';
import { denemeGorunumu, oyunSaati, sunucuFarki, ustBarCipi, type UstBarCipi } from './gorunum';
import { DENEME_YOL_ONEKI } from '../../providers/WebSocketProvider/cuzdanDurtusu';

export const DENEME_YOL_ANAHTARI = DENEME_YOL_ONEKI;

export type DenemeYolKaynagi = { hal: IlerlemeHali<YolDurumu>; okunduguAnMs: number };

export const denemeKaynagiOku = async (): Promise<DenemeYolKaynagi> => {
  const hal = await yolOku();
  return { hal, okunduguAnMs: Date.now() };
};

const denemesi = (k: DenemeYolKaynagi | undefined): DenemeDurumu | null =>
  k?.hal.tur === 'hazir' ? k.hal.veri.trial ?? null : null;

/** Cihaz saatinden oyun saati: `serverNow` okunduğu andaki farkla. */
export const kaynakOyunSaati = (k: DenemeYolKaynagi, cihazMs: number): number =>
  oyunSaati(cihazMs, k.hal.tur === 'hazir' ? sunucuFarki(k.hal.veri.serverNow, k.okunduguAnMs) : null);

/** Çip ya da null (GUIDE): trial null · 404 · offline · okunmadı → null. */
export const ustBarDenemesi = (k: DenemeYolKaynagi | undefined, cihazMs: number): UstBarCipi | null => {
  const t = denemesi(k);
  if (!k || !t) return null;
  return ustBarCipi(denemeGorunumu(t, kaynakOyunSaati(k, cihazMs)), t);
};

/** Bir sonraki sunucu anına kalan (ms, en az 0); an yoksa null. */
export const sonrakiOkumaGecikmesi = (k: DenemeYolKaynagi | undefined, cihazMs: number): number | null => {
  const an = sonrakiAn(k, cihazMs);
  return an == null || !k ? null : Math.max(0, an - kaynakOyunSaati(k, cihazMs));
};

const sonrakiAn = (k: DenemeYolKaynagi | undefined, cihazMs: number): number | null => {
  const t = denemesi(k);
  if (!k || !t) return null;
  const s = denemeGorunumu(t, kaynakOyunSaati(k, cihazMs)).sonrakiMs;
  return s != null && Number.isFinite(s) ? s : null;
};

/**
 * Aynı önbelleğin zamanlayıcısız gözlemcisi (Blok 279: deneme töreni). Zamanlayıcı tek kalır: yalnız
 * `useDenemeYolu` (üst çubuk) kurar; ikinci gözlemci aynı ana ikinci okuma koymaz. `istemci` verilirse
 * sağlayıcı yerine o (tören uygulamanın tek `queryClient`ını açıkça verir — sağlayıcının verdiğinin aynısı).
 */
export const useDenemeKaynagi = (uid: string | undefined, istemci?: QueryClient): DenemeYolKaynagi | undefined =>
  useQuery(
    {
      queryKey: [DENEME_YOL_ANAHTARI, uid],
      queryFn: denemeKaynagiOku,
      enabled: !!uid,
      staleTime: 30_000,
    },
    istemci,
  ).data;

export const useDenemeYolu = (uid: string | undefined): DenemeYolKaynagi | undefined => {
  const qc = useQueryClient();
  const data = useDenemeKaynagi(uid);
  const sorulan = useRef<number | null>(null);
  useEffect(() => {
    if (!uid) return;
    const simdi = Date.now();
    const an = sonrakiAn(data, simdi);
    const bekle = sonrakiOkumaGecikmesi(data, simdi);
    if (an == null || bekle == null || sorulan.current === an) return;
    const z = setTimeout(() => {
      sorulan.current = an;
      qc.invalidateQueries({ queryKey: [DENEME_YOL_ANAHTARI, uid] });
    }, bekle);
    return () => clearTimeout(z);
  }, [data, uid, qc]);
  return data;
};
