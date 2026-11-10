/**
 * Hata = DÜRÜST TEK SATIR (A-9; iOS `SKTerminalHatasi`, M1-D notu §2.6).
 *
 * Sunucunun cevabı sınıflanır, oyuncuya tek satır okunur; hiçbir hata sonuç
 * uydurmaz (kapanış 409'unda pozisyon açık kalır). Sınıflama iOS tablosu +
 * iOS'un sınıflamadığı, Server terminalinin döndürdüğü kodlar:
 *
 *   409 PRICE_OFFLINE            fiyatYok       (açılış/kapanış olmadı)
 *   409 POSITION_OPEN            pozisyonAcik   (klavye başına tek)
 *   402 · 409 NO_FUNDS           bakiyeYok
 *   409 NO_BATTERY               bataryaYok
 *   422 TRIGGER_INVALID {field}  tetikGecersiz
 *   422 MARGIN_TOO_SMALL         teminatYetmez  ← iOS'ta 422 hepsi "tetik"
 *   409 TRIAL_IN_RANKED          denemeRanked
 *   409 KEYBOARD_CHANGED         klavyeDegisti  ← Server-3 S2-b': kuşanılı klavye kotasyondan sonra değişti
 *   409 RANKED_NOT_OPEN          rankedKapali
 *   409 OWN_KEYBOARD_REQUIRED    kendiKlavye    ← iOS 8cb4367c: Ranked kuşanılı kendi klavyeyi ister
 *   403 ACCOUNT_LINK_REQUIRED    hesapBagla     ← iOS 8cb4367c: KARAR 53 ödül duvarı tek metni
 *   409 MATCH_MODE               macModu        ← iOS 8cb4367c: maç pozisyonu Ranked'de açılmaz
 *   409 RANKED_*  (başka)        rankedDiger    ← Ranked ailesi; yeni kod da susmaz
 *   409 MATCH_OVER               macBitti       ← M4 maç köprüsü (`mac.baglam.ts`)
 *   409 MATCH_BUSY               macMesgul      ← (`mac.service.ts`)
 *   409 MATCH_MARKET             macPazari
 *   404 MATCH_NOT_FOUND          macYok
 *   409 POSITION_STATE_CHANGED   durumDegisti   (gözcü önce kapattı)
 *   409 ACCOUNT_REQUIRED · 401   hesapGerekli
 *   404 POSITION_NOT_FOUND       bulunamadi     ← iOS'ta her 404 "kapalı"
 *   404 (başka)                  modulKapali    (`SK_TERMINAL_ENABLED` kapalı)
 *   503 (her kod)                kaynakYok      (SIGNING_KEY_MISSING · FEED_UNAVAILABLE · SOURCE_OFFLINE)
 *   ağ · çözümleme · bilinmeyen  ulasilamadi
 */
import { SozlesmeHatasi } from './sozlesme';

export type HataTuru =
  | 'fiyatYok'
  | 'pozisyonAcik'
  | 'bakiyeYok'
  | 'bataryaYok'
  | 'tetikGecersiz'
  | 'teminatYetmez'
  | 'denemeRanked'
  | 'klavyeDegisti'
  | 'rankedKapali'
  | 'kendiKlavye'
  | 'hesapBagla'
  | 'macModu'
  | 'rankedDiger'
  | 'macBitti'
  | 'macMesgul'
  | 'macPazari'
  | 'macYok'
  | 'durumDegisti'
  | 'hesapGerekli'
  | 'modulKapali'
  | 'kaynakYok'
  | 'bulunamadi'
  | 'ulasilamadi';

export type TerminalHatasi = {
  tur: HataTuru;
  /** HTTP durum kodu (varsa). */
  durum?: number;
  /** Sunucu kodu (varsa) — günlük ve test için; oyuncuya gösterilmez. */
  kod?: string;
  /** 422 TRIGGER_INVALID `details.field` (tp · sl · trailPct). */
  alan?: string;
};

/** Oyuncuya tek satır — dil tablosu anahtarı (EN + TR). */
export const HATA_METNI: Record<HataTuru, string> = {
  fiyatYok: 'sk.terminal.hata.fiyat',
  pozisyonAcik: 'sk.terminal.hata.acik',
  bakiyeYok: 'sk.terminal.hata.bakiye',
  bataryaYok: 'sk.terminal.hata.batarya',
  tetikGecersiz: 'sk.terminal.hata.tetik',
  teminatYetmez: 'sk.terminal.hata.teminat',
  denemeRanked: 'sk.terminal.hata.deneme',
  klavyeDegisti: 'sk.terminal.hata.klavye',
  rankedKapali: 'sk.terminal.hata.rankedKapali',
  kendiKlavye: 'sk.terminal.hata.kendiKlavye',
  hesapBagla: 'sk.terminal.hata.hesapBagla',
  macModu: 'sk.terminal.hata.macModu',
  rankedDiger: 'sk.terminal.hata.ranked',
  macBitti: 'sk.terminal.hata.macBitti',
  macMesgul: 'sk.terminal.hata.macMesgul',
  macPazari: 'sk.terminal.hata.macPazari',
  macYok: 'sk.terminal.hata.macYok',
  durumDegisti: 'sk.terminal.hata.degisti',
  hesapGerekli: 'sk.terminal.hata.hesap',
  modulKapali: 'sk.terminal.kapali',
  kaynakYok: 'sk.terminal.hata.kaynak',
  bulunamadi: 'sk.terminal.hata.yok',
  ulasilamadi: 'sk.terminal.hata.ag',
};

/**
 * X114 D2 (iOS X97 #10 `SKTerminalHatasi.modulSatiri`): Live Flow / Signal Board kendi
 * sayfası da olur; orada «terminal açık değil» konuyu yanlış söyler. Modül kapalı satırı
 * kök ailesinin onaylı cümlesi (`sk.m3.durum.kapali`, kabuk dili); öteki hâller aynen.
 * Döndürdüğü bir ANAHTAR + hangi tablodan okunacağı: kabuk anahtarı terminal tablosunda yok.
 */
export const MODUL_KAPALI_SATIRI = 'sk.m3.durum.kapali';
export const modulSatiri = (tur: HataTuru): { anahtar: string; kabuk: boolean } =>
  tur === 'modulKapali' ? { anahtar: MODUL_KAPALI_SATIRI, kabuk: true } : { anahtar: HATA_METNI[tur], kabuk: false };

/** `apiClient`in hata biçimi (`ApiError`): `{ status?, code?, message, details? }`. */
export type SunucuHatasi = { status?: number; code?: string; message?: string; details?: unknown };

export class TerminalIstekHatasi extends Error {
  constructor(public readonly hata: TerminalHatasi) {
    super(`sk-terminal ${hata.tur}${hata.kod ? ` (${hata.kod})` : ''}`);
  }
}

const alanOku = (details: unknown): string | undefined => {
  if (!details || typeof details !== 'object') return undefined;
  const f = (details as Record<string, unknown>).field;
  return typeof f === 'string' ? f : undefined;
};

/** Sunucu cevabını sınıflar. Kod yoksa yalnız durum kodu konuşur. */
export function sunucuHatasiniSinifla(e: SunucuHatasi): TerminalHatasi {
  const durum = e.status;
  const kod = e.code;
  const t = (tur: HataTuru, ek: Partial<TerminalHatasi> = {}): TerminalHatasi => ({ tur, durum, kod, ...ek });
  if (durum === 409) {
    switch (kod) {
      case 'PRICE_OFFLINE': return t('fiyatYok');
      case 'POSITION_OPEN': return t('pozisyonAcik');
      case 'NO_FUNDS': return t('bakiyeYok');
      case 'NO_BATTERY': return t('bataryaYok');
      case 'TRIAL_IN_RANKED': return t('denemeRanked');
      case 'KEYBOARD_CHANGED': return t('klavyeDegisti');
      case 'RANKED_NOT_OPEN': return t('rankedKapali');
      case 'OWN_KEYBOARD_REQUIRED': return t('kendiKlavye');
      case 'MATCH_MODE': return t('macModu');
      case 'MATCH_OVER': return t('macBitti');
      case 'MATCH_BUSY': return t('macMesgul');
      case 'MATCH_MARKET': return t('macPazari');
      case 'POSITION_STATE_CHANGED': return t('durumDegisti');
      case 'ACCOUNT_REQUIRED': return t('hesapGerekli');
    }
    if (kod?.startsWith('RANKED_')) return t('rankedDiger');
    return t('ulasilamadi');
  }
  if (durum === 402) return t('bakiyeYok');
  if (durum === 422) return kod === 'MARGIN_TOO_SMALL' ? t('teminatYetmez') : t('tetikGecersiz', { alan: alanOku(e.details) });
  if (durum === 401) return t('hesapGerekli');
  if (durum === 403 && kod === 'ACCOUNT_LINK_REQUIRED') return t('hesapBagla');
  if (durum === 404) {
    if (kod === 'POSITION_NOT_FOUND') return t('bulunamadi');
    if (kod === 'MATCH_NOT_FOUND') return t('macYok');
    return t('modulKapali');
  }
  if (durum === 503) return t('kaynakYok');
  return t('ulasilamadi');
}

/** Herhangi bir düşüşü sınıflar (tek huni: `yutan_dusus` — her düşüş okunur). */
export function sinifla(e: unknown): TerminalHatasi {
  if (e instanceof TerminalIstekHatasi) return e.hata;
  if (e instanceof SozlesmeHatasi) return { tur: 'ulasilamadi', kod: `SOZLESME:${e.alan}` };
  return { tur: 'ulasilamadi' };
}
