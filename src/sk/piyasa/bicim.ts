/**
 * Piyasa ekranlarının sayı biçimi (A-25) — iOS `SKPiyasaBicim` + kullandığı
 * `SKStrikeBicim` parçası (prototip `core/format.ts`). YALNIZ biçim: para
 * matematiği yok. `fmtCompact` (57.6K) yok: para yüzeyinde rakam daima tam.
 *
 * SANAL $ TUTARI BURADA YAZILMAZ (KARAR 52 R1): `fmtUsd`/`fmtSignedUsd`
 * tek modüldedir — `src/sk/para/sanalDolar.ts` (`metin` · `isaretli`, `dil`
 * zorunlu). Fiyat · adet · yüzde · kaldıraç (KARAR 52 i · KARAR 62 · R-K6)
 * TEK sayı biçimleyicisine devreder — `src/sk/sayi/sayi.ts`, `dil` zorunlu.
 * Fiyat hanesi `fiyatBasamagi` (eski 4/6 bantları kalktı), eksi ASCII `-`
 * (U+2212 kalktı, KARAR 52 d), kaldıraç sonda ASCII `x` (× kalktı, KARAR 62 b).
 *
 * Yuvarlama kuralı (iOS orkestra denetimi 7): değer önce basamağa yuvarlanır,
 * işaret ve renk YUVARLANMIŞ değerden okunur — "$0.00" yazan değer kayıp
 * kırmızısı giymez.
 */
import { fiyatDolar, fiyatSayisi, kaldiracMetni, oranMetni, sayiMetni, yuzdeMetni, type SayiDili } from '../sayi/sayi';

/** Ondalık basamağa yuvarla — yarım SIFIRDAN UZAĞA (Swift `rounded()`); −0 → 0. */
export const yuvarla = (n: number, basamak: number): number => {
  const k = 10 ** basamak;
  const y = (Math.sign(n) * Math.round(Math.abs(n) * k)) / k;
  return y === 0 ? 0 : y;
};

/** `fmtPct(n, basamak)` — yüzde girdisiyle: EN "+5.2%" · TR "+%5,2" (sıfır işaretsiz). */
export const yuzde = (n: number, dil: SayiDili, basamak = 2): string => yuzdeMetni(n, dil, basamak);

/** Oran girdisiyle (0.052 → EN "+5.2%" · TR "+%5,2"). */
export const oranYuzde = (oran: number, dil: SayiDili, basamak = 1): string => yuzdeMetni(oran * 100, dil, basamak);

/** `fmtPrice`: hane `fiyatBasamagi` (≥1000→2 · ≥1→3 · ≥0,01→5 · altı 8), `$` yok. */
export const fiyat = (p: number, dil: SayiDili): string => fiyatSayisi(p, dil);

/** Token fiyatı sanal $: `$0.23257` · TR `$0,23257`; eksi `$`dan önce. */
export const dolarFiyat = (p: number, dil: SayiDili): string => fiyatDolar(p, dil);

/** Ticker öneki (`$AMOWL`): para değil, ad. */
export const ticker = (t: string): string => `$${t}`;

/** Token adedi: ≥ 100 bir basamak, küçükse iki — EN "1,234.5" · TR "1.234,5". */
export const adet = (n: number, dil: SayiDili): string => {
  const h = Math.abs(n) >= 100 ? 1 : 2;
  return sayiMetni(n, dil, { min: h, max: h });
};

/** Baz puan → EN "1%" · "1.5%" · TR "%1" · "%1,5". */
export const bps = (b: number, dil: SayiDili): string => oranMetni(b / 100, dil, 1);

/** Kaldıraç (KARAR 62): EN "1.0x" · TR "1,0x" (× kalktı). */
export const kaldirac = (x: number, dil: SayiDili): string => kaldiracMetni(x, dil, 1);

/** `fmtAgo`: "4s" · "4m" · "1h 08m" · "3d". */
export const once = (sn: number): string => {
  const s = Math.max(0, Math.floor(sn));
  if (s < 60) return `${s}s`;
  const dk = Math.floor(s / 60);
  if (dk < 60) return `${dk}m`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa}h ${String(dk % 60).padStart(2, '0')}m`;
  return `${Math.floor(sa / 24)}d`;
};

/** Sunucu `toISOString()` → Date; okunamazsa null. */
export const tarih = (iso: string | null | undefined): Date | null => {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : new Date(t);
};

/** ISO'dan bugüne geçen saniye (gelecek → 0). */
export const gecenSn = (iso: string | null | undefined, simdi: number = Date.now()): number => {
  const t = tarih(iso);
  return t ? Math.max(0, (simdi - t.getTime()) / 1000) : 0;
};

/** UTC "HH:mm". */
export const saat = (t: Date): string =>
  `${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')}`;

/** Kâr/zarar yönü yuvarlanmış değerden (iOS `skPiyasaRengi`). */
export const yon = (n: number): 1 | -1 | 0 => {
  const y = yuvarla(n, 2);
  return y > 0 ? 1 : y < 0 ? -1 : 0;
};

/** Oranın yönü, yüzde bir basamakta yuvarlanmış (iOS `skPiyasaOranRengi`). */
export const oranYonu = (oran: number): 1 | -1 | 0 => {
  const y = yuvarla(oran * 100, 1);
  return y > 0 ? 1 : y < 0 ? -1 : 0;
};
