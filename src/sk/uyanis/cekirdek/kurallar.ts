/**
 * Uyanışın küçük saf kuralları (A-8) — her biri iOS'taki tek bir yerin aynası.
 */

// ── Arcade ödeme katı (iOS `SK/Cekirdek/SKArcade.swift`) ──────────────────────
// Kalabalık havuzu (`crowdPools`) YOK: havuz gerçek girişlerden, sunucudan.
export type ArcadeTaraf = 'up' | 'down';
export type ArcadeHavuzu = { up: number; down: number };

export const katilimla = (h: ArcadeHavuzu, taraf: ArcadeTaraf, miktar: number): ArcadeHavuzu =>
  taraf === 'up' ? { up: h.up + miktar, down: h.down } : { up: h.up, down: h.down + miktar };

/** Kazanırsa 1 $ ne döner (kendi koyduğu dâhil). */
export const odemeKati = (h: ArcadeHavuzu, taraf: ArcadeTaraf): number => {
  const t = taraf === 'up' ? h.up : h.down;
  return t > 0 ? (h.up + h.down) / t : 0;
};

// ── Canlı besleme (iOS `SKBeslemeDurumu`) ────────────────────────────────────
// RN'in fiyat deposu (A-2) üç hâli zaten tazelik kuralıyla verir:
// LIVE · OFFLINE (soket kapalı ya da 15 sn bayat) · BEKLIYOR (bağlanıyor).
export type BeslemeDurumu = 'canli' | 'cevrimdisi' | 'baglaniyor';

export const beslemeDurumu = (depo: 'LIVE' | 'OFFLINE' | 'BEKLIYOR', adresVar: boolean): BeslemeDurumu => {
  if (!adresVar) return 'cevrimdisi';
  return depo === 'LIVE' ? 'canli' : depo === 'OFFLINE' ? 'cevrimdisi' : 'baglaniyor';
};

/** SK·AI cümlesi — şeritle AYNI iddia (iOS orkestra denetimi 8). */
export const aiCumleAnahtari = (d: BeslemeDurumu): string =>
  d === 'canli' ? 'uyanis.ai' : d === 'cevrimdisi' ? 'uyanis.ai.cevrimdisi' : 'uyanis.ai.baglaniyor';

export const seritAnahtari = (d: BeslemeDurumu): string =>
  d === 'canli' ? 'uyanis.serit.canli' : d === 'cevrimdisi' ? 'uyanis.serit.cevrimdisi' : 'uyanis.serit.baglaniyor';

// ── Strike yoklaması (iOS `SKStrikeYoklama`) ─────────────────────────────────
/** Saniyede 1; son uyanış sunucunun `remainingMs`ine hizalı, sıkı döngü yok. */
export const STRIKE_YOKLAMA_MS = 1000;
export const sonrakiBeklemeMs = (kalanMs: number | null | undefined): number =>
  kalanMs == null || kalanMs <= 0 ? STRIKE_YOKLAMA_MS : Math.min(STRIKE_YOKLAMA_MS, kalanMs);

/** Arcade tur ve giriş yoklaması (iOS `SKArcadeServisi.yoklamaMs`). */
export const ARCADE_YOKLAMA_MS = 500;

// ── Strike canlı efekti sabitleri (iOS `SKUyanisAkisi`, prototip `StrikeStage.tsx`) ──
export const STRIKE = {
  komboDonumleri: [3, 5, 8, 13, 21] as readonly number[],
  isiBoleni: 0.8,
  isiSonumMs: 1_600,
  canliTikAraligiMs: 220,
  buharEsigiPct: -0.15,
  izTavani: 240,
  /** Teklif halkasının turu (prototip `firstStrike.offerRingMs`). */
  halkaMs: 15_000,
} as const;

/**
 * Alan penceresi (saat) — Server `strike.rules.ts` `ALAN_PENCERE_MS` aynası (web
 * `STRIKE_WINDOW_HOURS`, iOS `SKStrikeSaatBicimi.pencereSaat`). Yalnız alan GELMEDİĞİNDE
 * okunur (sonuç kartı `uyanis.sonuc.alan.yok`); alan varsa sunucunun `windowHours`u.
 */
export const STRIKE_ALAN_PENCERE_SAAT = 24;

/** Uyanış patlaması (`Landing.tsx` `wake`). */
export const UYANIS_PATLAMASI = {
  kivilcim: { sayi: 28, guc: 1.1 },
  koz: { sayi: 40, guc: 1.2 },
} as const;

// ── Hata sınıflama (iOS `SKStrikeHatasi` · `SKCuzdanHatasi` · `SKArcadeHatasi`) ──
export type SunucuHatasi = { status?: number; code?: string } | undefined;

export type StrikeHatasi = 'fiyatYok' | 'acikStrikeVar' | 'modulKapali' | 'ulasilamadi';
export const strikeHatasi = (e: SunucuHatasi): StrikeHatasi => {
  const s = e?.status, c = e?.code;
  if (s === 409 && c === 'PRICE_OFFLINE') return 'fiyatYok';
  if (s === 409 && c === 'STRIKE_OPEN') return 'acikStrikeVar';
  if (s === 404 || s === 401 || (s === 409 && c === 'ACCOUNT_REQUIRED')) return 'modulKapali';
  return 'ulasilamadi';
};
export const STRIKE_HATA_METNI: Record<StrikeHatasi, string> = {
  fiyatYok: 'uyanis.strike.hata.fiyat',
  acikStrikeVar: 'uyanis.strike.hata.acik',
  modulKapali: 'uyanis.strike.kapali',
  ulasilamadi: 'uyanis.strike.hata.ag',
};

export type CuzdanHatasi = 'iptal' | 'kimlikBaskaHesabin' | 'kanitYok' | 'epostaAlinmis' | 'modulKapali' | 'ulasilamadi';
/** Sunucu ve Firebase/Google hataları — kod metinleri RN Firebase biçiminde. */
export const cuzdanHatasi = (e: unknown): CuzdanHatasi => {
  const h = e as { status?: number; code?: string } | undefined;
  if (h && typeof h.status === 'number') {
    const s = h.status, c = h.code;
    if (s === 403 && (c === 'PROVIDER_PROOF_REQUIRED' || c === 'EMAIL_PROOF_REQUIRED')) return 'kanitYok';
    if (s === 409 && c === 'EMAIL_TAKEN') return 'epostaAlinmis';
    if (s === 404 || s === 401 || (s === 409 && c === 'ACCOUNT_REQUIRED') || (s === 403 && c === 'ACCOUNT_LINK_REQUIRED')) {
      return 'modulKapali';
    }
    return 'ulasilamadi';
  }
  const kod = String(h?.code ?? '');
  if (
    kod === 'auth/credential-already-in-use' ||
    kod === 'auth/email-already-in-use' ||
    kod === 'auth/account-exists-with-different-credential'
  ) {
    return 'kimlikBaskaHesabin';
  }
  // Google: SIGN_IN_CANCELLED (`statusCodes`) · Apple (Android web akışı): iptal.
  if (kod === 'SIGN_IN_CANCELLED' || kod === '-5' || kod === '12501' || kod === 'auth/web-context-cancelled' || kod === 'iptal') {
    return 'iptal';
  }
  return 'ulasilamadi';
};
export const CUZDAN_HATA_METNI: Record<CuzdanHatasi, string> = {
  iptal: 'uyanis.cuzdan.hata.iptal',
  kimlikBaskaHesabin: 'uyanis.cuzdan.hata.baska',
  kanitYok: 'uyanis.cuzdan.hata.kanit',
  epostaAlinmis: 'uyanis.cuzdan.hata.eposta',
  modulKapali: 'uyanis.cuzdan.kapali',
  ulasilamadi: 'uyanis.strike.hata.ag',
};

export type ArcadeHatasi = 'turKilitli' | 'zatenIcinde' | 'goldYok' | 'bakiyeYok' | 'fiyatYok' | 'modulKapali' | 'ulasilamadi';
export const arcadeHatasi = (e: SunucuHatasi): ArcadeHatasi => {
  const s = e?.status, c = e?.code;
  if (s === 409) {
    if (c === 'ROUND_LOCKED') return 'turKilitli';
    if (c === 'ALREADY_IN') return 'zatenIcinde';
    if (c === 'NO_GOLD') return 'goldYok';
    if (c === 'NO_FUNDS') return 'bakiyeYok';
    if (c === 'PRICE_OFFLINE') return 'fiyatYok';
    if (c === 'ACCOUNT_REQUIRED') return 'modulKapali';
  }
  if (s === 404 || s === 401) return 'modulKapali';
  return 'ulasilamadi';
};
export const ARCADE_HATA_METNI: Record<ArcadeHatasi, string> = {
  turKilitli: 'uyanis.arcade.hata.kilit',
  zatenIcinde: 'uyanis.arcade.hata.icinde',
  goldYok: 'uyanis.arcade.hata.gold',
  bakiyeYok: 'uyanis.arcade.hata.bakiye',
  fiyatYok: 'uyanis.strike.hata.fiyat',
  modulKapali: 'uyanis.arcade.kapali',
  ulasilamadi: 'uyanis.strike.hata.ag',
};
