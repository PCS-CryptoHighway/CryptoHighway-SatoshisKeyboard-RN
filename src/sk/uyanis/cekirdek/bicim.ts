/**
 * UYANIŞ SAYI BİÇİMİ (A-8) — iOS `SKStrikeBicim.swift` · `SKUyanisFiyat` ·
 * `SKArcadeBicim` · `SKStrikeSaatBicimi` birebir.
 *
 * SANAL $ TUTARI BURADA YAZILMAZ (KARAR 52 R1): `fmtUsd`/`fmtSignedUsd`
 * tek modüldedir — `src/sk/para/sanalDolar.ts` (`metin` · `isaretli`, `dil`
 * zorunlu). Fiyat · yüzde · Gold · kaldıraç · kat (KARAR 52 i · KARAR 62 ·
 * R-K6) TEK sayı biçimleyicisine devreder — `src/sk/sayi/sayi.ts`, `dil`
 * zorunlu; eksi ASCII `-` (U+2212 kalktı). Arcade katı ÇARPANDIR (KARAR 62 c):
 * sonda ASCII `x`, `×` yok — iOS `sk-k6-birlesim-4` `SKArcadeBicim.kat` =
 * `SKSayi.carpan`; dize `uyanis.arcade.kat` artık yalnız `%@` taşır
 * (`tools/dil-ustune.mjs`, iOS birleşince kapanır).
 *
 * YUVARLAMA KURALI (iOS orkestra denetimi 7): değer önce BASAMAĞA yuvarlanır,
 * işaret ve renk YUVARLANMIŞ değerden okunur — "$0.00" yazan bir değer
 * kırmızı giymez.
 */
import { carpanMetni, fiyatDolar, kaldiracMetni, oranMetni, sayiMetni, yuzdeMetni, type SayiDili } from '../../sayi/sayi';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';
import { skDil } from '../../kabuk/dil';

/** `fmtPrice`: EN `$84,409.83` · TR `$84.409,83` (hane `fiyatBasamagi`); `null` → "—". */
export const fiyatMetni = (fiyat: number | null | undefined, dil: SayiDili): string => {
  if (fiyat == null || !Number.isFinite(fiyat)) return '—';
  return fiyatDolar(fiyat, dil);
};

/** Basamağa yuvarlanmış değer: −0 doğmaz. Swift `.rounded()` = yarıyı sıfırdan uzağa. */
export const yuvarla = (n: number, basamak: number): number => {
  const k = 10 ** basamak;
  const x = n * k;
  const y = (x < 0 ? -Math.round(-x) : Math.round(x)) / k;
  return y === 0 ? 0 : y;
};

/** `fmtPct(n, basamak)`: EN `+1.10%` · TR `+%1,10` (sıfır işaretsiz). */
export const yuzde = (n: number, dil: SayiDili, basamak = 2): string => yuzdeMetni(n, dil, basamak);

/** `fmtLeverage` (KARAR 62): EN "5.0x" · TR "5,0x". */
export const kaldirac = (x: number, dil: SayiDili): string => kaldiracMetni(x, dil, 1);

/** Taban puan → EN "0.1%" · TR "%0,1". */
export const bps = (b: number, dil: SayiDili): string => oranMetni(b / 100, dil, 2);

/** Prototip `fmtClock`: "0:12" (yukarı yuvarlanmış saniye). */
export const arcadeSaat = (ms: number): string => {
  const s = Math.floor(Math.max(0, ms + 999) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Ödeme katı (KARAR 62 c): EN "1.85x" · TR "1,85x" — iOS `SKArcadeBicim.kat` (k6). */
export const kat = (x: number, dil: SayiDili): string => carpanMetni(x, dil, { min: 2, max: 2 });

/** Pencere saatleri: tamsa "24", değilse EN "1.5" · TR "1,5". */
export const saatMetni = (saat: number, dil: SayiDili): string => sayiMetni(saat, dil, { min: 0, max: 1 });

/** Gold gibi tam sayılar (`TrueScale.exact`): EN "12,500" · TR "12.500". */
export const tamSayi = (n: number, dil: SayiDili): string => sayiMetni(Math.trunc(n), dil, { min: 0, max: 0 });

/** Kazanç/zarar/düz — YUVARLANMIŞ değerden. `null` = soluk. */
export type PnlRengi = 'veri' | 'zarar' | 'metin' | 'soluk';
export const pnlRengi = (n: number | null | undefined, basamak = 2): PnlRengi => {
  if (n == null) return 'soluk';
  const y = yuvarla(n, basamak);
  return y > 0 ? 'veri' : y < 0 ? 'zarar' : 'metin';
};

/** iOS `%@` biçimi: sırayla, `%N$@` konumla yerine koyar (iOS `String(format:)`; Blok 164b). */
export const bicimle = (kalip: string, ...degerler: string[]): string => {
  let sira = 0;
  return sayiEkiDuzelt(kalip, degerler, skDil()).replace(/%(?:(\d+)\$)?@/g, (_, konum: string | undefined) =>
    degerler[konum ? Number(konum) - 1 : sira++] ?? '',
  );
};

/** ISO anı (ms); okunamazsa `null`. */
export const isoMs = (s: string | null | undefined): number | null => {
  if (!s) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : null;
};
