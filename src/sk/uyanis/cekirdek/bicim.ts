/**
 * UYANIŞ SAYI BİÇİMİ (A-8) — iOS `SKStrikeBicim.swift` · `SKUyanisFiyat` ·
 * `SKArcadeBicim` · `SKStrikeSaatBicimi` birebir. Bütün sayılar en-US
 * (fiyat bir sayıdır, cümle değil).
 *
 * YUVARLAMA KURALI (iOS orkestra denetimi 7): değer önce BASAMAĞA yuvarlanır,
 * işaret ve renk YUVARLANMIŞ değerden okunur — "−$0.00" doğmaz ve "$0.00" yazan
 * bir değer kırmızı giymez.
 */

const EKSI = '−';

/** `fmtPrice`: `$` + binlik virgül + iki ondalık; `null` → "—". */
export const fiyatMetni = (fiyat: number | null | undefined): string => {
  if (fiyat == null || !Number.isFinite(fiyat)) return '—';
  const [tam, kesir] = Math.abs(fiyat).toFixed(2).split('.');
  const gruplu = tam.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${fiyat < 0 ? '-' : ''}$${gruplu}.${kesir}`;
};

/** Basamağa yuvarlanmış değer: −0 doğmaz. Swift `.rounded()` = yarıyı sıfırdan uzağa. */
export const yuvarla = (n: number, basamak: number): number => {
  const k = 10 ** basamak;
  const x = n * k;
  const y = (x < 0 ? -Math.round(-x) : Math.round(x)) / k;
  return y === 0 ? 0 : y;
};

const usd = (n: number) => fiyatMetni(Math.abs(n));

/** `fmtUsd`: eksi işaretli, artı işaretsiz. */
export const dolar = (n: number): string => {
  const y = yuvarla(n, 2);
  return y < 0 ? EKSI + usd(y) : usd(y);
};

/** `fmtSignedUsd`. */
export const isaretliDolar = (n: number): string => {
  const y = yuvarla(n, 2);
  return y > 0 ? '+' + usd(y) : y < 0 ? EKSI + usd(y) : usd(y);
};

/** `fmtPct(n, basamak)`. */
export const yuzde = (n: number, basamak = 2): string => {
  const y = yuvarla(n, basamak);
  const s = `${Math.abs(y).toFixed(basamak)}%`;
  return y > 0 ? '+' + s : y < 0 ? EKSI + s : s;
};

/** `fmtLeverage`: "5.0x". */
export const kaldirac = (x: number): string => `${x.toFixed(1)}x`;

/** Taban puan → "0.1%". */
export const bps = (b: number): string => {
  let s = (b / 100).toFixed(2);
  while (s.endsWith('0')) s = s.slice(0, -1);
  if (s.endsWith('.')) s = s.slice(0, -1);
  return s + '%';
};

/** Prototip `fmtClock`: "0:12" (yukarı yuvarlanmış saniye). */
export const arcadeSaat = (ms: number): string => {
  const s = Math.floor(Math.max(0, ms + 999) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Ödeme katı "1.85". */
export const kat = (x: number): string => x.toFixed(2);

/** Pencere saatleri: tamsa "24", değilse "1.5". */
export const saatMetni = (saat: number): string =>
  Math.round(saat) === saat ? String(saat) : saat.toFixed(1);

/** Gold gibi tam sayılar: binlik virgül (`TrueScale.exact`). */
export const tamSayi = (n: number): string => String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Kazanç/zarar/düz — YUVARLANMIŞ değerden. `null` = soluk. */
export type PnlRengi = 'veri' | 'zarar' | 'metin' | 'soluk';
export const pnlRengi = (n: number | null | undefined, basamak = 2): PnlRengi => {
  if (n == null) return 'soluk';
  const y = yuvarla(n, basamak);
  return y > 0 ? 'veri' : y < 0 ? 'zarar' : 'metin';
};

/** iOS `%@` biçimi: sırayla yerine koyar (iOS `String(format:)` yalnız `%@`). */
export const bicimle = (kalip: string, ...degerler: string[]): string => {
  let i = 0;
  return kalip.replace(/%@/g, () => degerler[i++] ?? '');
};

/** ISO anı (ms); okunamazsa `null`. */
export const isoMs = (s: string | null | undefined): number | null => {
  if (!s) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : null;
};
