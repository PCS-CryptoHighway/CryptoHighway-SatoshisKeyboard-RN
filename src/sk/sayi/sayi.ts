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
 *   yuzdeSabit      EN `1.20%`        TR `%1,20`       (işaret isteğe bağlı; eski toFixed + '%')
 *   oranMetni       EN `1.5%`         TR `%1,5`        (sondaki sıfır düşer)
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

/**
 * Prototip `priceDigits` (iOS `SKSanalDolar.fiyatBasamagi`): ≥ 1 → 2 · ≥ 0,01 → 5 · altı 8.
 * KARAR 154 (a): 1–1000 bandı 3 → 2 hane (`$80.770` binlik gibi okunuyordu; SOL adımı 0,01).
 */
export const fiyatBasamagi = (fiyat: number): number => {
  const p = Math.abs(fiyat);
  if (p >= 1000) return 2;
  if (p >= 1) return 2;
  if (p >= 0.01) return 5;
  return 8;
};

/** Piyasa fiyatının SAYISI (`$` yok): EN `81,108.11` · `101.19` · TR `81.108,11` · `101,19`. */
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

/**
 * Fiyat FARKI (iOS `SKSayi.fark`, X156): uzaklık · aralık genişliği · ATR — hane REFERANS fiyatın
 * (`fiyatBasamagi(referans)`), farkın kendi büyüklüğünün değil: 900 @ 65.000 → EN `$900.00` · TR `$900,00`
 * (eski `$900.000` binlik okunuyordu); 0,5 @ 101 → `$0.500`. Referans yoksa / sıfır / sonlu değilse iki hane.
 */
export const farkDolar = (fark: number, referans: number | null | undefined, dil: SayiDili): string => {
  const b = referans != null && Number.isFinite(referans) && referans !== 0 ? fiyatBasamagi(referans) : 2;
  const g = sayiMetni(fark, dil, { min: b, max: b });
  if (g === '—') return g;
  return g.startsWith('-') ? `-$${g.slice(1)}` : `$${g}`;
};

/** Yüzde (girdi yüzde birimi: 9.38 = %9,38), işaretli: EN `+9.38%` · `-1.20%` · TR `+%9,38` · `-%1,20`. */
export const yuzdeMetni = (yuzde: number, dil: SayiDili, hane = 2): string =>
  yuzdeSabit(yuzde, dil, hane, true);

/**
 * `%`yi dilin yerine koyar; gövde ZATEN biçimli (`sayiMetni`, `sayiDizesiMetni`, `kisaSayiMetni`).
 * İşaret `%`den önce: EN `45%` · `-1.20%` · TR `%45` · `-%1,20` (KARAR 52 i). `—` aynen.
 * Uygulamada `%` sayıya yalnız burada yapışır (`tools/nobet/tr_bicim.py`).
 */
export const yuzdeEki = (govde: string, dil: SayiDili): string => {
  if (govde === '—') return govde;
  const isaret = govde.startsWith('-') || govde.startsWith('+') ? govde[0] : '';
  const g = govde.slice(isaret.length);
  return dil === 'tr' ? `${isaret}%${g}` : `${isaret}${g}%`;
};

/**
 * Sabit haneli yüzde (eski `x.toFixed(n) + '%'`'in dilli hâli): EN `1.20%` · `-0.50%`
 * · TR `%1,20` · `-%0,50`; `isaretli` iken pozitif `+` (sıfır işaretsiz). Sonlu değilse `—`.
 */
export const yuzdeSabit = (yuzde: number, dil: SayiDili, hane = 2, isaretli = false): string =>
  yuzdeEki(sayiMetni(yuzde, dil, { min: hane, max: hane }, isaretli), dil);

/** İşaretsiz oran yüzdesi (`%5`, `%1,5` · `5%`, `1.5%`): baz puan, dilim payı. Hane 0–`max`, sondaki sıfır düşer. */
export const oranMetni = (yuzde: number, dil: SayiDili, max = 2): string =>
  yuzdeEki(sayiMetni(yuzde, dil, { min: 0, max }), dil);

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
 * Ondalık DİZE (`'84409.83'`, coin miktarı `'1234.56789012'`) → dilin ayracıyla,
 * float'a çevirmeden (hane ve değer bayt bayt korunur): EN `84,409.83` · TR
 * `84.409,83`. Sayı biçiminde değilse olduğu gibi döner. Server `sayiDizesiMetni`.
 */
export const sayiDizesiMetni = (dize: string, dil: SayiDili): string => {
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(dize.trim());
  if (!m) return dize;
  const [, eksi, tam, kesir] = m;
  const sifir = /^0*$/.test(tam + (kesir ?? ''));
  const { binlik, ondalik } = AYRAC[dil];
  return (eksi && !sifir ? '-' : '') + grupla(tam.replace(/^0+(?=\d)/, ''), binlik) + (kesir ? ondalik + kesir : '');
};

// ── RN'in kendi iki yardımcısı (Server'da karşılığı yok; iOS `TrueScale.exact`
//    ve `formatToShortNumber` aynası, R-K6b). Beş ekran modülünün kopyası buraya
//    iner; EN çıktısı eski kopyalarla bayt bayt aynı, TR yalnız ayraç ve harf.

/** iOS `TrueScale.exact` — tam sayıya AŞAĞI, gruplu: EN `1,500` · TR `1.500`. Sonlu değilse `—`. */
export const tamSayiMetni = (n: number, dil: SayiDili): string =>
  Number.isFinite(n) ? sayiMetni(Math.floor(n), dil, { max: 0 }) : '—';

/** iOS `formatToShortNumber` ekleri; TR ilk dört kademe sanal $ `kisa` ile aynı (CLDR tr: B · Mn · Mr · Tn). */
const KISA_EK: Readonly<Record<SayiDili, readonly string[]>> = (() => {
  const en = ['', 'K', 'M', 'B', 'T', 'q', 'Q', 's', 'S', 'O', 'N', 'd', 'U', 'D', '!', '@', '#', '$', '%', '^', '&', '*'];
  return { en, tr: ['', '\u00A0B', '\u00A0Mn', '\u00A0Mr', '\u00A0Tn', ...en.slice(5)] };
})();

/**
 * KISA SAYI (puan, üye, skor — para DEĞİL; sanal $ için `sanalDolar.kisa`).
 * iOS `formatToShortNumber` floor yolu: < 1000 olduğu gibi (en çok 2 hane,
 * AŞAĞI); üstü kademe + bir ondalık AŞAĞI, `,0`/`.0` düşer, ±999,9'da durur.
 * EN `1.5K` · `22.5K` · `3.4M` · TR `1,5 B` · `22,5 B` · `3,4 Mn`. NaN `0` (iOS).
 */
export const kisaSayiMetni = (n: number, dil: SayiDili): string => {
  if (Number.isNaN(n)) return '0';
  const { ondalik } = AYRAC[dil];
  const mutlak = Math.abs(n);
  if (mutlak < 1000) {
    if (Math.floor(n) === n) return String(Math.trunc(n));
    // NumberFormatter ondalık tabanda keser (0.29 → "0.29"); ikilik `0.29*100 = 28.99…` payı:
    return String(Math.floor(n * 100 + 1e-9) / 100).replace('.', ondalik);
  }
  const ekler = KISA_EK[dil];
  const kat = Math.min(Math.max(Math.floor(Math.log10(mutlak) / 3), 0), ekler.length - 1);
  let yuvarlak = Math.floor((n / Math.pow(1000, kat)) * 10) / 10;
  if (yuvarlak >= 1000) yuvarlak = 999.9;
  else if (yuvarlak <= -1000) yuvarlak = -999.9;
  const metin = yuvarlak.toFixed(1);
  return (metin.endsWith('.0') ? metin.slice(0, -2) : metin.replace('.', ondalik)) + ekler[kat];
};

// ═══ KISA ADET (KARAR 52 f+i · KARAR 158 a; iOS `SKSayi.kisaAdet` d2cb76cb) ═══════════════════════════════
// Adet (taban birim hacim, alınan / satılan) `$`sız kısa biçim — pilot `CK.kisaAdet(n, {dM: 2, alt: |n| ≥ 100 ? 0 : 2})`:
// ≥ 1e12 `T`/`Tn` 2 hane · ≥ 1e9 `B`/`Mr` 2 · ≥ 1e6 `M`/`Mn` 2 · ≥ 1e3 `K`/`B` 1 · 100–999 0 hane · < 100 2 hane; yuvarlama
// AŞAĞI (pilot `Math.floor`). Harfler `KISA_EK` (TR U+00A0 + harf). Depoda TEK adet biçimleyicisi (KARAR 158 a).

type AdetDilimi = { bolen: number; hane: number; harf: number };
const kisaAdetDilimi = (buyuk: number): AdetDilimi =>
  buyuk >= 1e12 ? { bolen: 1e12, hane: 2, harf: 4 }
    : buyuk >= 1e9 ? { bolen: 1e9, hane: 2, harf: 3 }
      : buyuk >= 1e6 ? { bolen: 1e6, hane: 2, harf: 2 }
        : buyuk >= 1e3 ? { bolen: 1e3, hane: 1, harf: 1 }
          : buyuk >= 100 ? { bolen: 1, hane: 0, harf: 0 }
            : { bolen: 1, hane: 2, harf: 0 };
const adetMetni = (n: number, d: AdetDilimi, dil: SayiDili): string => {
  const olcek = Math.pow(10, d.hane);
  const v = Math.floor((Math.abs(n) / d.bolen) * olcek + 1e-9) / olcek;
  return (n < 0 && v > 0 ? '-' : '') + sayiMetni(v, dil, { min: d.hane, max: d.hane }) + KISA_EK[dil][d.harf];
};

/** Tek adet: 44.68 → `44.68` · 412.9 → `412` · 51 234.56 → EN `51.2K` · TR `51,2 B`. Sonlu değilse `—`. */
export const kisaAdet = (n: number, dil: SayiDili): string =>
  Number.isFinite(n) ? adetMetni(n, kisaAdetDilimi(Math.abs(n)), dil) : '—';

/**
 * Adet ÇİFTİ (KARAR 158 a, KARAR 154 b emsali): hane ve harf çiftin BÜYÜĞÜNDEN — aynı roldeki iki sayı aynı hanede:
 * `25,61 / 19,07` · `412 / 99` · `51,2 B / 48,0 B`. Biri sonlu değilse ikisi de `—`.
 */
export const kisaAdetCifti = (a: number, b: number, dil: SayiDili): [string, string] => {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return ['—', '—'];
  const d = kisaAdetDilimi(Math.max(Math.abs(a), Math.abs(b)));
  return [adetMetni(a, d, dil), adetMetni(b, d, dil)];
};

/**
 * EKSEN biçimleyicisi, WebView için ES5 metni: `function(n, hane, binlik, ondalik)`.
 * `eksenSayisi` ile aynı çıktı (vektörle sınanır). İki grafik sayfası bu metni
 * AYNEN taşır (`var EKSEN = …;`).
 */
export const EKSEN_JS = String.raw`function(n,h,b,o){if(!isFinite(n))return '—';var s=Math.abs(n).toFixed(h).split('.');var k=s[1]||'';var z=/^0*$/.test(s[0]+k);return (n<0&&!z?'-':'')+s[0].replace(/\B(?=(\d{3})+(?!\d))/g,b)+(k?o+k:'');}`;

/** `fiyatBasamagi`in WebView metni (`var BASAMAK = …;`). */
export const BASAMAK_JS = String.raw`function(f){var p=Math.abs(f);return p>=1000?2:p>=1?2:p>=0.01?5:8;}`;
