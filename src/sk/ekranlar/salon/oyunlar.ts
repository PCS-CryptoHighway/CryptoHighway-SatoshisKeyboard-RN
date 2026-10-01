/**
 * Oyun salonunun kart tablosu (A-21) — iOS `GamesHubView` + M4 oyunları.
 *
 * iOS sırası ve kapıları AYNEN:
 *   DŌJŌ      → sunucu söyler (`/fight-arena/home › available`)
 *   CLASH     → uzak bayrak `CLASH_ENABLED`
 *   MERGEFALL → "IN FORGING" sessiz kartı (vaat yok, tarih yok)
 *   MINERIFT  → `PHOTON_ENABLED` açıksa canlı, kapalıysa "IN FORGING"
 *
 * M4 (A-21 talimatı): LSA · LASER · MERGE FALL · ARENA · BTC FALL kendi SK
 * bayraklarının arkasında (Server `feature-flag.service.ts` M4 · S5-0;
 * `sk.config.ts › MODULE_FLAG`). BTC FALL, iOS'un MERGEFALL kartının yerini
 * alır (M4 notu I5-e: "GamesHubView:61 kart tıklanır") — bayrak kapalıyken
 * iOS'taki dövülüyor kartı yerinde kalır (eksiltme yok).
 *
 * AÇILMAMIŞ SİSTEM YÜZEY OLAMAZ (iOS `FeatureGate`): bayrağı kapalı canlı kart
 * ÇİZİLMEZ; bilinmeyen bayrak KAPALIDIR (`useFlag`). Açık kart `yolYurut`la
 * gider: Android'de ekranı yoksa yol DÜRÜST BOŞ KÖKE çıkar (OFFLINE), sahte
 * oyun yok. Kartın adı çipin KENDİ adıdır (`yolAdi`) — ikinci ad doğmaz.
 */
import type { SkYol } from '../../kabuk/sozlesme';

export type M4Oyunu = { kimlik: string; yol: SkYol; bayrak: string };

/** Sıra = talimatın sırası. Bayrak adları Server'dan nöbetlenir (`sozlesme/server-ayna.json`). */
export const M4_OYUNLARI: readonly M4Oyunu[] = [
  { kimlik: 'lsa', yol: 'lsa', bayrak: 'SK_LFK_ENABLED' },
  { kimlik: 'mergeFall', yol: 'mergeFall', bayrak: 'SK_MERGE_FALL_ENABLED' },
  { kimlik: 'laser', yol: 'laser', bayrak: 'SK_LFK_ENABLED' },
  { kimlik: 'arena', yol: 'arenaDuel', bayrak: 'SK_ARENA_ENABLED' },
];

export const BTC_FALL: M4Oyunu = { kimlik: 'btcFall', yol: 'btcFall', bayrak: 'SK_BTC_FALL_ENABLED' };

/** iOS `FeatureGate` uzak bayrakları. */
export const CLASH_BAYRAGI = 'CLASH_ENABLED';
export const RIFT_BAYRAGI = 'PHOTON_ENABLED';

export type SalonKarti =
  | { tur: 'dojo' }
  /** Canlı kart: iOS `clashCard`/`riftCard` grameri. `ust`/`alt` iOS dil anahtarı; M4'te yok. */
  | { tur: 'canli'; kimlik: string; yol: SkYol; baslik: string | null; ust?: string; alt?: string }
  /** iOS `forgingCard` — dokunulmaz, vaatsiz. */
  | { tur: 'dovuluyor'; kimlik: string; baslik: string; alt: string; ikon: 'yigin' | 'elmas' };

type Girdi = { arenaAcik: boolean; bayrak: (anahtar: string) => boolean };

export const salonKartlari = ({ arenaAcik, bayrak }: Girdi): SalonKarti[] => {
  const kartlar: SalonKarti[] = [];
  if (arenaAcik) kartlar.push({ tur: 'dojo' });
  if (bayrak(CLASH_BAYRAGI)) {
    kartlar.push({ tur: 'canli', kimlik: 'clash', yol: 'clash', baslik: 'CLASH', ust: 'games.hub.clash', alt: 'clash.lobby.subtitle' });
  }
  if (bayrak(BTC_FALL.bayrak)) {
    kartlar.push({ tur: 'canli', kimlik: BTC_FALL.kimlik, yol: BTC_FALL.yol, baslik: null });
  } else {
    kartlar.push({ tur: 'dovuluyor', kimlik: 'mergefall', baslik: 'MERGEFALL', alt: 'games.mergefall.subtitle', ikon: 'yigin' });
  }
  if (bayrak(RIFT_BAYRAGI)) {
    kartlar.push({ tur: 'canli', kimlik: 'rift', yol: 'rift', baslik: 'MINERIFT', ust: 'games.hub.rift', alt: 'rift.subtitle' });
  } else {
    kartlar.push({ tur: 'dovuluyor', kimlik: 'minerift', baslik: 'MINERIFT', alt: 'games.minerift.subtitle', ikon: 'elmas' });
  }
  for (const o of M4_OYUNLARI) {
    if (bayrak(o.bayrak)) kartlar.push({ tur: 'canli', kimlik: o.kimlik, yol: o.yol, baslik: null });
  }
  return kartlar;
};

/** Salonun okuduğu bütün bayraklar (abonelik + sözleşme testi). */
export const SALON_BAYRAKLARI: readonly string[] = [
  CLASH_BAYRAGI,
  RIFT_BAYRAGI,
  BTC_FALL.bayrak,
  ...new Set(M4_OYUNLARI.map(o => o.bayrak)),
];
