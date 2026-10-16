/**
 * Cüzdan geçmişi — `/sk/wallet` `activity[]` (Server Blok 361; DERSLER KARAR 115 S4, RN Blok 364).
 *
 * Satır = oyunun tek defterindeki para taşıyan hareket. Bu dosya SAF hesabı ve kancayı taşır;
 * çizim `SkCuzdanHareketleri.tsx`. Kural:
 *   · BİR istek: üst çubuğun `SK_CUZDAN_ANAHTARI` + `skCuzdanOku`su (aynı anahtar, aynı tazelik);
 *     `apiClient` burada çağrılmaz.
 *   · Dürüst hâl (iOS 363 `SKUyanisCuzdanHareketleri` + `SKCuzdanServisi.yukle`): yanıt yok →
 *     `soruluyor`; sunucu cevap verdi ama hesap istedi → `hesap`; 404 (modül bayrağı kapalı) →
 *     `kapali` («BU SUNUCUDA AÇIK DEĞİL», orkestra D-2); yalnız gerçekten okunamadı (ağ · 5xx · eski Server `activity` yok · oturum yok) →
 *     `offline`; `[]` → `bos` (dört parça); satır → `var`. Sıfır uydurulmaz, OFFLINE uydurulmaz.
 *   · Etiket kaynağın adıdır (`cuzdan.hareket.tur.<kind>`), bilinmeyen tür `…tur.other`;
 *     parçalar işaretli, para `p1xMetni` (P1X defteri), zaman UTC (web ile aynı biçim).
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { SK_CUZDAN_ANAHTARI, SK_CUZDAN_TAZELIK, skCuzdanOku } from '../kabuk/ustBarOzeti';
import { cuzdanCoz, type CuzdanHareketi } from '../paket/sozlesme';
import { p1xMetni, type ParaDili } from '../para/sanalDolar';
import { sayiMetni } from '../sayi/sayi';
import { cT, cTf } from './dil';

export const TUR_ANAHTARI = 'cuzdan.hareket.tur.';
const KALEM_ANAHTARI = 'cuzdan.hareket.kalem.';

export type HareketDurumu = 'soruluyor' | 'offline' | 'hesap' | 'kapali' | 'bos' | 'var';
export type HareketHali = { durum: HareketDurumu; hareketler: CuzdanHareketi[] };

/** Etiket = kaynağın adı; bilinmeyen tür "Game activity" / «Oyun hareketi» (web `activity.kind.other`). */
export const hareketEtiketi = (kind: string): string =>
  cT(TUR_ANAHTARI + kind) ?? cT(TUR_ANAHTARI + 'other') ?? kind;

/** İşaret sayıyla: `+300`, `-120`; sıfır parça yazılmaz (çağıran eler). */
const isaretli = (n: number, metin: string): string => `${n > 0 ? '+' : n < 0 ? '-' : ''}${metin}`;

/** Satırın parçaları (web `ActivityRow` ile aynı sıra: $ · gold · eşyalar); sıfır olan yazılmaz. */
export const hareketParcalari = (h: CuzdanHareketi, dil: ParaDili): string[] => {
  const parcalar: string[] = [];
  if (h.usdCents !== 0) parcalar.push(isaretli(h.usdCents, p1xMetni(Math.abs(h.usdCents), dil)));
  if (h.gold !== 0) parcalar.push(cTf('cuzdan.hareket.gold', isaretli(h.gold, sayiMetni(Math.abs(h.gold), dil, { min: 0, max: 1 }))));
  for (const k of h.items) {
    if (k.quantity === 0) continue;
    const adet =
      k.itemCode === 'H2O'
        ? sayiMetni(Math.abs(k.quantity) / 100, dil, { min: 2, max: 2 }) // H2O defterde centi
        : sayiMetni(Math.abs(k.quantity), dil, { min: 0, max: 0 });
    const n = isaretli(k.quantity, adet);
    parcalar.push(cT(KALEM_ANAHTARI + k.itemCode) !== undefined ? cTf(KALEM_ANAHTARI + k.itemCode, n) : cTf(KALEM_ANAHTARI + 'other', n, k.itemCode));
  }
  return parcalar;
};

/** `2026-10-16 05:12 UTC` — dakika hassasiyeti, UTC; web `Wallet.tsx` ile aynı biçim. */
export const hareketZamani = (iso: string): string => `${new Date(iso).toISOString().slice(0, 16).replace('T', ' ')} UTC`;

/** Satır toplamı pozitifse kazanç rengi (web `positive`). */
export const hareketPozitif = (h: CuzdanHareketi): boolean =>
  h.usdCents + h.gold + h.items.reduce((s, k) => s + k.quantity, 0) > 0;

/**
 * Okunamayan gövdenin sebebi — iOS `SKCuzdanHatasi.sinifla` → `SKCuzdanServisi.yukle` (hesap · kapali):
 * sunucu CEVAP VERDİ ve hesap istedi (401 · 409 `ACCOUNT_REQUIRED` · 403 `ACCOUNT_LINK_REQUIRED`) →
 * `hesap`; 404 (`/sk/wallet` modül bayrağı kapalı) → `kapali`; gerisi (ağ · zaman aşımı · 5xx · başka
 * 4xx, kanıt isteyen 403 dahil) → `offline`. Bağlantı varken OFFLINE demek yalan olur (iOS `SKM3KokDurumu.hesap`).
 */
export const hataSebebi = (hata: unknown): 'hesap' | 'kapali' | 'offline' => {
  const h = (typeof hata === 'object' && hata !== null ? hata : {}) as { status?: unknown; code?: unknown };
  if (h.status === 401 || (h.status === 409 && h.code === 'ACCOUNT_REQUIRED') || (h.status === 403 && h.code === 'ACCOUNT_LINK_REQUIRED')) return 'hesap';
  if (h.status === 404) return 'kapali';
  return 'offline';
};

/** Saf hâl makinesi: ham gövde + "yanıt bekleniyor" + sorgu hatası → altı hâlden biri. */
export const hareketDurumu = (govde: unknown, bekliyor: boolean, hata?: unknown): HareketHali => {
  if (bekliyor) return { durum: 'soruluyor', hareketler: [] };
  const hareketler = cuzdanCoz(govde)?.activity;
  if (hareketler === undefined) return { durum: hataSebebi(hata), hareketler: [] };
  return { durum: hareketler.length === 0 ? 'bos' : 'var', hareketler };
};

/** Üst çubukla AYNI sorgu (anahtar · okuyucu · tazelik) → `/sk/wallet` bir kez okunur. */
export const useSkCuzdanHareketleri = (): HareketHali => {
  const uid = useAuthStore(s => s.user?.uid);
  const { data, isPending, error } = useQuery({
    queryKey: [SK_CUZDAN_ANAHTARI, uid],
    queryFn: skCuzdanOku,
    enabled: !!uid,
    staleTime: SK_CUZDAN_TAZELIK,
  });
  return useMemo(() => hareketDurumu(data, !!uid && isPending, error), [data, isPending, uid, error]);
};
