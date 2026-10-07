/**
 * SAYI — RN'in TEK sayı biçimleyicisi (KARAR 52 i · KARAR 62 · K6 · R-K6).
 *
 * Server `src/features/sk-cekirdek/sayi.rules.ts`in aynasıdır: aynı işlev,
 * aynı algoritma (`toFixed` — sayının KESİN ikili değeri üzerinde, yarım
 * sıfırdan uzağa), aynı vektörler (`__tests__/sayi-vektorleri.json` Server
 * `tests/icerik/sayi-vektorleri.json` v2'nin bayt aynası). Sanal $ TUTARI
 * burada değil: `src/sk/para/sanalDolar.ts` (KARAR 52 R1).
 *
 *   sayiMetni       EN `1,234.5`      TR `1.234,5`
 *   fiyatSayisi     EN `81,108.11`    TR `81.108,11`   (hane fiyatBasamagi)
 *   fiyatDolar      EN `$81,108.11`   TR `$81.108,11`  (eksi `$`dan önce)
 *   yuzdeMetni      EN `+9.38%`       TR `+%9,38`      (sıfır işaretsiz)
 *   kaldiracMetni   EN `1.0x`         TR `1,0x`        (sonda ASCII x)
 *   carpanMetni     EN `1.47x`        TR `1,47x`
 *   eksenSayisi     EN `83,280.00`    TR `83.280,00`   (hane grafik başına sabit, $ yok)
 *
 * `dil` ZORUNLU, varsayılan yok (TR cümlede sessiz en-US doğmasın). Çağıran
 * `seciliParaDili()` verir — uygulamanın SEÇİLİ dili, cihaz bölgesi değil.
 * Eksi ASCII `-` (U+2212 yok); sıfıra yuvarlanan negatif `-` taşımaz.
 *
 * Grafik ekseni WebView içinde biçimlenir (K6-c: köprü yok): `EKSEN_JS` ve
 * `BASAMAK_JS` iki grafik sayfasına (`grafikSayfasi.ts`, `grafik.html`)
 * AYNEN girer; `__tests__/sayi.test.ts` metni eval edip vektörle sınar ve
 * sayfalardaki kopyanın bu metinle bayt bayt aynı olduğunu denetler.
 */
import { grupla, seciliParaDili, type ParaDili } from '../para/sanalDolar';

export type SayiDili = ParaDili;
export { seciliParaDili };

/** CLDR ayraçları (KARAR 52 a). */
export const AYRAC: Readonly<Record<SayiDili, { binlik: string; ondalik: string }>> = {
  en: { binlik: ',', ondalik: '.' },
  tr: { binlik: '.', ondalik: ',' },
};

export interface Hane {
  /** En az ondalık hane (sondaki sıfır buraya kadar kalır). Varsayılan 0. */
  min?: number;
  /** En çok ondalık hane. Varsayılan `max(min, 2)`. */
  max?: number;
}

/** Sayı → `1,234.5` · `1.234,5`; `isaretli` iken pozitif `+` (sıfır işaretsiz). Sonlu değilse `—`. */
export const sayiMetni = (n: number, dil: SayiDili, hane: Hane = {}, isaretli = false): string => {
  if (!Number.isFinite(n)) return '—';
  const min = hane.min ?? 0;
  const max = Math.max(hane.max ?? Math.max(min, 2), min);
  const [tam, kesirHam = ''] = Math.abs(n).toFixed(max).split('.');
  let kesir = kesirHam;
  while (kesir.length > min && kesir.endsWith('0')) kesir = kesir.slice(0, -1);
  const sifir = /^0*$/.test(tam + kesir);
  const isaret = sifir ? '' : n < 0 ? '-' : isaretli ? '+' : '';
  const { binlik, ondalik } = AYRAC[dil];
  return isaret + grupla(tam, binlik) + (kesir ? ondalik + kesir : '');
};

/** Prototip `priceDigits` (iOS `SKSanalDolar.fiyatBasamagi`): ≥ 1000 → 2 · ≥ 1 → 3 · ≥ 0,01 → 5 · altı 8. */
export const fiyatBasamagi = (fiyat: number): number => {
  const p = Math.abs(fiyat);
  if (p >= 1000) return 2;
  if (p >= 1) return 3;
  if (p >= 0.01) return 5;
  return 8;
};

/** Piyasa fiyatının SAYISI (`$` yok): EN `81,108.11` · `101.190` · TR `81.108,11` · `101,190`. */
export const fiyatSayisi = (fiyat: number, dil: SayiDili): string => {
  const b = fiyatBasamagi(fiyat);
  return sayiMetni(fiyat, dil, { min: b, max: b });
};

/** Piyasa fiyatı `$` ile (sanal $ kuralı: `$` önde, eksi `$`dan önce): `$81,108.11` · `-$5,000` (TR). */
export const fiyatDolar = (fiyat: number, dil: SayiDili): string => {
  const g = fiyatSayisi(fiyat, dil);
  if (g === '—') return g;
  return g.startsWith('-') ? `-$${g.slice(1)}` : `$${g}`;
};

/** Yüzde (girdi yüzde birimi: 9.38 = %9,38), işaretli: EN `+9.38%` · `-1.20%` · TR `+%9,38` · `-%1,20`. */
export const yuzdeMetni = (yuzde: number, dil: SayiDili, hane = 2): string => {
  if (!Number.isFinite(yuzde)) return '—';
  const govde = sayiMetni(Math.abs(yuzde), dil, { min: hane, max: hane });
  const sifir = !/[1-9]/.test(govde);
  const isaret = sifir ? '' : yuzde < 0 ? '-' : '+';
  return dil === 'tr' ? `${isaret}%${govde}` : `${isaret}${govde}%`;
};

/** İşaretsiz oran yüzdesi (`%5`, `%1,5` · `5%`, `1.5%`): baz puan, dilim payı. Hane 0–`max`, sondaki sıfır düşer. */
export const oranMetni = (yuzde: number, dil: SayiDili, max = 2): string => {
  const g = sayiMetni(yuzde, dil, { min: 0, max });
  if (g === '—') return g;
  return dil === 'tr' ? `%${g}` : `${g}%`;
};

/** Grafik EKSENİ sayısı: hane grafik başına SABİT (`fiyatBasamagi(son kapanış)`), `$` yok (K6-a, b). */
export const eksenSayisi = (n: number, dil: SayiDili, hane: number): string =>
  sayiMetni(n, dil, { min: hane, max: hane });

/** KALDIRAÇ (KARAR 62 a, b): EN `1.0x` · `250x` · TR `1,0x` · `250x`. `hane` bugünkü haneyi korur. */
export const kaldiracMetni = (x: number, dil: SayiDili, hane = 1): string => {
  if (!Number.isFinite(x)) return '—';
  return sayiMetni(x, dil, { min: hane, max: hane }) + 'x';
};

/**
 * CH 1.3 kaldıracı (KARAR 62 f): tam sayı `10x` AYNEN kalır (ondalık eklenmez);
 * kesirli gelirse dilin ayracıyla tek hane (`2,5x`). Eski ekranlar ve kaydırıcı ipucu.
 */
export const kaldiracTamMetni = (x: number, dil: SayiDili): string =>
  kaldiracMetni(x, dil, Number.isInteger(x) ? 0 : 1);

/** Kaldıraç DIŞI ÇARPAN (KARAR 62 c): sonda `x`, `×` yok — EN `1.47x` · `3x` · TR `1,47x`. */
export const carpanMetni = (x: number, dil: SayiDili, hane: Hane = { min: 0, max: 2 }): string => {
  if (!Number.isFinite(x)) return '—';
  return sayiMetni(x, dil, hane) + 'x';
};

/**
 * EKSEN biçimleyicisi, WebView için ES5 metni: `function(n, hane, binlik, ondalik)`.
 * `eksenSayisi` ile aynı çıktı (vektörle sınanır). İki grafik sayfası bu metni
 * AYNEN taşır (`var EKSEN = …;`).
 */
export const EKSEN_JS = String.raw`function(n,h,b,o){if(!isFinite(n))return '—';var s=Math.abs(n).toFixed(h).split('.');var k=s[1]||'';var z=/^0*$/.test(s[0]+k);return (n<0&&!z?'-':'')+s[0].replace(/\B(?=(\d{3})+(?!\d))/g,b)+(k?o+k:'');}`;

/** `fiyatBasamagi`in WebView metni (`var BASAMAK = …;`). */
export const BASAMAK_JS = String.raw`function(f){var p=Math.abs(f);return p>=1000?2:p>=1?3:p>=0.01?5:8;}`;
