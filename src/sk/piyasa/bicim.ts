/**
 * Piyasa ekranlarının sayı biçimi (A-25) — iOS `SKPiyasaBicim` + kullandığı
 * `SKStrikeBicim` parçası (prototip `core/format.ts`). Bütün sayılar en-US,
 * dilden bağımsız (fiyat bir sayıdır, cümle değil). YALNIZ biçim: para
 * matematiği yok. `fmtCompact` (57.6K) yok: para yüzeyinde rakam daima tam.
 *
 * Yuvarlama kuralı (iOS orkestra denetimi 7): değer önce basamağa yuvarlanır,
 * işaret ve renk YUVARLANMIŞ değerden okunur — "−$0.00" doğmaz, "$0.00"
 * yazan değer kayıp kırmızısı giymez.
 */
const EKSI = '−';

/** Ondalık basamağa yuvarla — yarım SIFIRDAN UZAĞA (Swift `rounded()`); −0 → 0. */
export const yuvarla = (n: number, basamak: number): number => {
  const k = 10 ** basamak;
  const y = (Math.sign(n) * Math.round(Math.abs(n) * k)) / k;
  return y === 0 ? 0 : y;
};

/** Binlik ayraçlı, sabit basamaklı (en_US_POSIX). */
const sayi = (n: number, basamak: number): string => {
  const [tam, kesir] = Math.abs(n).toFixed(basamak).split('.');
  const gruplu = tam.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return kesir ? `${gruplu}.${kesir}` : gruplu;
};

/** iOS `SKUyanisFiyat.metin`: `$` + binlik + iki ondalık (mutlak). */
const usdMetin = (n: number) => `$${sayi(Math.abs(n), 2)}`;

/** `fmtUsd`: eksi işaretli, artı işaretsiz. */
export const dolar = (n: number): string => {
  const y = yuvarla(n, 2);
  return y < 0 ? EKSI + usdMetin(y) : usdMetin(y);
};

/** `fmtSignedUsd`. */
export const isaretliDolar = (n: number): string => {
  const y = yuvarla(n, 2);
  return y > 0 ? `+${usdMetin(y)}` : y < 0 ? EKSI + usdMetin(y) : usdMetin(y);
};

/** `fmtPct(n, basamak)` — yüzde girdisiyle (5.2 → "+5.2%"). */
export const yuzde = (n: number, basamak = 2): string => {
  const y = yuvarla(n, basamak);
  const s = `${Math.abs(y).toFixed(basamak)}%`;
  return y > 0 ? `+${s}` : y < 0 ? EKSI + s : s;
};

/** Oran girdisiyle (0.052 → "+5.2%"). */
export const oranYuzde = (oran: number, basamak = 1): string => yuzde(oran * 100, basamak);

/** `fmtPrice`: fiyat küçüldükçe basamak artar (token fiyatı 0.00003 olabilir). */
export const fiyat = (p: number): string => {
  const m = Math.abs(p);
  const basamak = m >= 1000 ? 2 : m >= 1 ? 3 : m >= 0.01 ? 4 : m >= 0.0001 ? 6 : 8;
  return (p < 0 ? EKSI : '') + sayi(m, basamak);
};

export const dolarFiyat = (p: number): string => `$${fiyat(p)}`;

/** Ticker öneki (`$AMOWL`): para değil, ad. */
export const ticker = (t: string): string => `$${t}`;

/** Token adedi: ≥ 100 bir basamak, küçükse iki. */
export const adet = (n: number): string => {
  const m = Math.abs(n);
  return (n < 0 ? EKSI : '') + (m >= 100 ? sayi(m, 1) : sayi(m, 2));
};

/** Baz puan → "1%" · "1.5%". */
export const bps = (b: number): string => {
  const y = b / 100;
  return y === Math.round(y) ? `${y.toFixed(0)}%` : `${y.toFixed(1)}%`;
};

/** Kaldıraç "1.0×" (iOS `String(format: "%.1f×")`). */
export const kaldirac = (x: number): string => `${x.toFixed(1)}×`;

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
