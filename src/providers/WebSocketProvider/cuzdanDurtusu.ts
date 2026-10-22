/**
 * `sk:wallet` DÜRTÜSÜ (Server M2 · `features/sk-cuzdan/cuzdan.socket.ts`)
 *
 * Bir DÜRTMEDİR, yükleme değil: sunucu bakiye değişti der, bakiye TAŞIMAZ.
 * Gerçek tek yerde (REST) kalır; bu dosya payload'dan hiçbir sayı okumaz,
 * yalnız bakiyeyi gösteren sorguları bayatlatır ve react-query açık olanları
 * REST'ten yeniden çeker. Yoklama eklenmez (iOS `ClashViewModel` kuralı:
 * dürtü gelince okunur, gelmezse okunmaz).
 *
 * Sunucu bakiyesi üç kaynaktan (`skBakiyeleri`): memory core P1X · GOLD ·
 * H2O eşyası. RN'de karşılıkları:
 *   ['wallet', uid]             → `/users/:uid/memory-core` (useWallet)
 *   ['user-item-by-code', uid]  → GOLD, H2O ve her seviye (useUserItem)
 *   ['user-items', uid]         → envanter listesi (paket/forge kalemleri)
 *
 * Sebep `trial` (Blok 268): deneme başladı ya da EMBER — üst çubuğun deneme çipi
 * `['sk-path', uid]` (`sk/deneme/useDenemeYolu.ts`) de bayatlar; `/sk/path` hemen okunur.
 *
 * iOS 09-30 itibarıyla `sk:wallet`i henüz işlemiyor (origin/sk grep 0);
 * emsal aynı sunucu kalıbındaki `clash:changed` işleyicisidir.
 */
import type { WSMessageIn } from './types';

/** Server `SkCuzdanDurtuSebebi` aynası; nöbet her koşuda karşılaştırır. */
export const CUZDAN_DURTU_SEBEPLERI = [
  'starterPack',
  'starterKit',
  'forge',
  'pack',
  'streak',
  'trial',
  'quest',
  'topup',
] as const;
export type CuzdanDurtuSebebi = (typeof CUZDAN_DURTU_SEBEPLERI)[number];

export interface SkCuzdanDurtusuPayload {
  reason: CuzdanDurtuSebebi | (string & {});
}

type SorguIstemcisi = {
  invalidateQueries: (filtre: { queryKey: readonly unknown[] }) => unknown;
};

/** Dürtü gelince bayatlatılan sorgu anahtarları (ön ek eşleşmesi). */
export const cuzdanSorgulari = (uid: string): (readonly unknown[])[] => [
  ['wallet', uid],
  ['user-item-by-code', uid],
  ['user-items', uid],
];

/** `/sk/path` sorgu anahtarının ön eki (`DENEME_YOL_ANAHTARI` ile aynı; nöbet G6 eşler). */
export const DENEME_YOL_ONEKI = 'sk-path';

/** Sebebe göre bayatlatılan anahtarlar: her sebepte cüzdan; `trial`de ek olarak `/sk/path`. */
export const durtuSorgulari = (uid: string, sebep: unknown): (readonly unknown[])[] =>
  sebep === 'trial' ? [...cuzdanSorgulari(uid), [DENEME_YOL_ONEKI, uid]] : cuzdanSorgulari(uid);

/**
 * `sk:wallet` ise bakiyeyi REST'ten yeniden okutur ve `true` döner.
 * Oturum yoksa (uid yok) hiçbir şey yapmaz: dürtü zaten kişiye özeldir.
 */
export const cuzdanDurtusunuIsle = (
  mesaj: WSMessageIn,
  sorgular: SorguIstemcisi,
  uid: string | null | undefined,
): boolean => {
  if (mesaj.type !== 'sk:wallet') return false;
  if (!uid) return true;
  const sebep = (mesaj.payload as { reason?: unknown } | undefined)?.reason;
  durtuSorgulari(uid, sebep).forEach(queryKey => sorgular.invalidateQueries({ queryKey }));
  return true;
};
