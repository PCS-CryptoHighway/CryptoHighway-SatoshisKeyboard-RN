/**
 * A-15 · Saf kurallar — iOS `PasswordPolicy` · `ZeroLaw` (kullanılan alt küme)
 * · `formatToShortNumber` (floor). RN'siz; test `kurallar.test.ts`.
 */

// ── Şifre (iOS `Components/Common/PasswordPolicy.swift`) ─────────────────
// ASCII bilerek: sunucunun regex'leri `[a-z]` `[A-Z]` `\d` (gerekçe iOS'ta).

export const sifreKurali = (ham: string) => {
  const enAz8 = [...ham].length >= 8;
  const kucuk = /[a-z]/.test(ham);
  const buyuk = /[A-Z]/.test(ham);
  const rakam = /[0-9]/.test(ham);
  // Sunucu `[^A-Za-z0-9]`: ASCII harf/rakam OLMAYAN her şey özel ("ç" de).
  const ozel = /[^A-Za-z0-9]/.test(ham);
  return {
    hasMinimumLength: enAz8,
    hasBothCases: kucuk && buyuk,
    hasDigit: rakam,
    hasSpecialCharacter: ozel,
    /** `auth.schema.ts · resetPasswordSchema` aynası — yalnız kurtarma dayatır. */
    meetsServerPolicy: enAz8 && kucuk && buyuk && rakam && ozel,
  };
};

/** iOS `UpdatePasswordView.isButtonDisabled` (eşik kayıtla hizalı: min 8). */
export const sifreDugmesiKapali = (s: { mevcut: string; yeni: string; tekrar: string }): boolean =>
  uyusmazlik(s.yeni, s.tekrar) || !s.mevcut || !s.yeni || !s.tekrar || !sifreKurali(s.yeni).hasMinimumLength;

/** iOS `validate()`: tekrar boşken hata yok. */
export const uyusmazlik = (yeni: string, tekrar: string): boolean => tekrar.length > 0 && tekrar !== yeni;

// ── Sıfır yasası (iOS `Extensions&Enums/ZeroLaw.swift`) ──────────────────

export const SIFIR = {
  unsealed: 'UNSEALED',
  unmarked: 'UNMARKED',
  unmeasured: 'UNMEASURED',
  unknownTight: '—',
} as const;

/** `ZeroLaw.rank(_:)` */
export const sira = (v: number | null | undefined): string => (v != null && v > 0 ? `#${v}` : SIFIR.unsealed);

/** `ZeroLaw.count(formatted:empty:)` — sıfırdan farklı rakam yoksa kelime. */
export const sayiYaDa = (metin: string, bos: string): string => (/[1-9]/.test(metin) ? metin : bos);

/** `ZeroLaw.reported(_:missing:)` */
export const bildirilen = (v: number | null | undefined, eksik: string = SIFIR.unknownTight): string =>
  v == null ? eksik : String(v);

/**
 * `ZeroLaw.isWord(_:)` — ilk karakter rakam DEĞİLSE kelime. iOS'ta `#7` de
 * kelime sayılır (ilk karakter `#`); parite davranışın kendisidir.
 */
export const kelimeMi = (metin: string): boolean => !/^[0-9]/.test(metin);

// ── Kısa sayı (iOS `SymbolFormatting.swift › formatToShortNumber`, floor) ─

const EKLER = ['', 'K', 'M', 'B', 'T', 'q', 'Q', 's', 'S', 'O', 'N', 'd', 'U', 'D', '!', '@', '#', '$', '%', '^', '&', '*'];

/** EFFORT sayısı: asla yukarı yuvarlanmaz (§7b.5). 1.999.999 → "1.9M". */
export const kisaSayi = (sayi: number): string => {
  if (Number.isNaN(sayi)) return '0';
  const mutlak = Math.abs(sayi);
  if (mutlak < 1000) {
    if (Math.floor(sayi) === sayi) return String(Math.trunc(sayi));
    // en_US_POSIX · en çok 2 ondalık · floor · gruplama yok. NumberFormatter
    // ondalık tabanda keser (0.29 → "0.29"); ikilik `0.29*100 = 28.99…` payı:
    const f = Math.floor(sayi * 100 + 1e-9) / 100;
    return String(f);
  }
  let kat = Math.floor(Math.log10(mutlak) / 3);
  if (kat >= EKLER.length) kat = EKLER.length - 1;
  if (kat < 0) kat = 0;
  const kisa = sayi / Math.pow(1000, kat);
  let yuvarlak = Math.floor(kisa * 10) / 10;
  if (yuvarlak >= 1000) yuvarlak = 999.9;
  else if (yuvarlak <= -1000) yuvarlak = -999.9;
  const metin = yuvarlak.toFixed(1);
  return (metin.endsWith('.0') ? metin.slice(0, -2) : metin) + EKLER[kat];
};

/** `formatToShortNumber(String)` — sayı değilse ham metin, boşsa "0". */
export const kisaSayiMetin = (ham: string | null | undefined): string => {
  const s = (ham ?? '').trim();
  if (!s) return '0';
  const n = Number(s);
  return Number.isFinite(n) ? kisaSayi(n) : s;
};

/** iOS `AllTimeRankInfo.formattedScore`: skor yoksa "-". */
export const tumZamanSkoru = (skor: string | null | undefined): string => (skor == null ? '-' : kisaSayiMetin(skor));

/**
 * iOS `DateFormatter(dateStyle: .medium)` — ISO8601 → kısa tarih; çözülemezse
 * ham metin (iOS: `guard let date … else { return periodStart }`).
 */
export const kisaTarih = (iso: string, yerel: string): string => {
  const t = Date.parse(iso);
  if (!/^\d{4}-\d{2}-\d{2}T/.test(iso) || Number.isNaN(t)) return iso;
  return new Date(t).toLocaleDateString(yerel, { year: 'numeric', month: 'short', day: 'numeric' });
};
