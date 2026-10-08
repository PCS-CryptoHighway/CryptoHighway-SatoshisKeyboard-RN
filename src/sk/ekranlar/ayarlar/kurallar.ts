/**
 * A-15 · Saf kurallar — iOS `PasswordPolicy` · `ZeroLaw` (kullanılan alt küme)
 * · `formatToShortNumber` (floor). RN'siz; test `kurallar.test.ts`.
 */
import { kisaSayiMetni, type SayiDili } from '../../sayi/sayi';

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
// Tek kaynak `src/sk/sayi` (KARAR 52 i): `dil` zorunlu — EN `1.9M` · TR `1,9 Mn`.

/** EFFORT sayısı: asla yukarı yuvarlanmaz (§7b.5). 1.999.999 → "1.9M" (TR "1,9 Mn"). */
export const kisaSayi = (sayi: number, dil: SayiDili): string => kisaSayiMetni(sayi, dil);

/** `formatToShortNumber(String)` — sayı değilse ham metin, boşsa "0". */
export const kisaSayiMetin = (ham: string | null | undefined, dil: SayiDili): string => {
  const s = (ham ?? '').trim();
  if (!s) return '0';
  const n = Number(s);
  return Number.isFinite(n) ? kisaSayi(n, dil) : s;
};

/** iOS `AllTimeRankInfo.formattedScore`: skor yoksa "-". */
export const tumZamanSkoru = (skor: string | null | undefined, dil: SayiDili): string =>
  skor == null ? '-' : kisaSayiMetin(skor, dil);

/**
 * iOS `DateFormatter(dateStyle: .medium)` — ISO8601 → kısa tarih; çözülemezse
 * ham metin (iOS: `guard let date … else { return periodStart }`).
 */
export const kisaTarih = (iso: string, yerel: string): string => {
  const t = Date.parse(iso);
  if (!/^\d{4}-\d{2}-\d{2}T/.test(iso) || Number.isNaN(t)) return iso;
  return new Date(t).toLocaleDateString(yerel, { year: 'numeric', month: 'short', day: 'numeric' });
};
