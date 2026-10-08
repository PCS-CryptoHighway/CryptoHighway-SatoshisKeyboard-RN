/**
 * SANAL $ — RN'in TEK para biçimleyicisi (KARAR 52 · R1).
 *
 * Kural tek kaynaktan: proje kökü `SANAL-DOLAR-ISTEMCI-KURALI.md`
 * (`KARAR-NOTU-SANAL-DOLAR-2026-10-02.md` §3). Önceden üç kopya vardı
 * (`sk/terminal`, `sk/piyasa`, `sk/uyanis/cekirdek` `bicim.ts`); üçü de
 * en-US'e sabitti ve ikisi U+2212 eksi basıyordu. Şimdi hepsi buradan geçer.
 *
 *   metin    EN `$10,000.00` · `-$0.75`    TR `$10.000,00` · `-$0,75`
 *   isaretli EN `+$0.75` · `-$0.75`        TR `+$0,75` · `-$0,75` (sıfırda `+`)
 *   kisa     EN `$1.2K · $1.2M · $3.4B`    TR `$1,2 B · $1,2 Mn · $3,4 Mr`
 *
 * `dil` ZORUNLU, varsayılan yok: varsayılan olsaydı TR cümlede sessizce en-US
 * kalırdı (bulgunun kendisi). Çağıran `seciliParaDili()` verir — uygulamanın
 * SEÇİLİ dili (`ayarYereli` ile aynı kaynak, `skDil()`), cihaz bölgesi değil.
 *
 * ÖLÇÜ: Node `Intl.NumberFormat('en-US'|'tr-TR', {style:'currency',
 * currency:'USD'})`; kısa biçim `{notation:'compact', maximumFractionDigits:1,
 * roundingMode:'floor'}`, |usd| < 1000 ise önce `floor`. Çıktı BİREBİR tutar
 * (`__tests__/sanalDolar.test.ts`: ortak vektörler + rastgele girdi). Hermes'in
 * `Intl`ine güvenilmez (A-10 ölçülemedi listesi) — biçim elle kurulur.
 *
 * KESİNLİK: sayı, JS'in en kısa ondalık yazımından (`String(x)`) RAKAM
 * DİZESİ olarak okunur; yuvarlama o dize üstünde yapılır (ICU da aynı
 * dizeyi okur). Böylece `1.005` → `$1.01` olur, ikili çarpım tuzağı
 * (`1.005 × 100 = 100.4999…`) doğmaz. P1X girdisi (`p1xMetni`) 100'e kayan
 * nokta bölmesiyle değil, ondalık noktayı iki basamak kaydırarak çevrilir;
 * dize girdi (2^53'ü aşan defter değeri) hiç sayıya dönmez.
 *
 * Bu dilimde DEĞİL (KARAR 52 (i), ikinci dilim): piyasa fiyatı
 * (`fiyatBasamagi`), Gold, KEYS, adet, yüzde. Onlar kendi dosyalarında kalır
 * ve gruplamayı buradaki `grupla`dan alır (ayraç kopyası yok).
 */
import { skDil } from '../kabuk/dil';

export type ParaDili = 'en' | 'tr';

/** Uygulamanın seçili dili (`ayarYereli()` `tr-TR` ⇔ `tr`). */
export const seciliParaDili = (): ParaDili => (skDil() === 'tr' ? 'tr' : 'en');

/** CLDR ayraçları: EN `10,000.50` · TR `10.000,50`. */
const AYRAC: Readonly<Record<ParaDili, { binlik: string; ondalik: string }>> = {
  en: { binlik: ',', ondalik: '.' },
  tr: { binlik: '.', ondalik: ',' },
};

/** CLDR kısa harfleri; TR'de sayı ile harf arası BÖLÜNMEZ boşluk (U+00A0). */
const KISA_HARF: Readonly<Record<ParaDili, readonly string[]>> = {
  en: ['', 'K', 'M', 'B', 'T'],
  tr: ['', '\u00A0B', '\u00A0Mn', '\u00A0Mr', '\u00A0Tn'],
};

/** Rakam dizesini üçerli gruplar (`'1234567'`, `','` → `1,234,567`). */
export const grupla = (rakamlar: string, binlik: string): string =>
  rakamlar.replace(/\B(?=(\d{3})+(?!\d))/g, binlik);

/** Mutlak değerin ondalık yazımı: `tam` başta sıfırsız (en az `'0'`). */
type Ondalik = { eksi: boolean; tam: string; kesir: string };

const sadelestir = (eksi: boolean, rakam: string, nokta: number): Ondalik => {
  let r = rakam;
  let n = nokta;
  if (n <= 0) {
    r = '0'.repeat(1 - n) + r;
    n = 1;
  }
  if (n > r.length) r += '0'.repeat(n - r.length);
  return { eksi, tam: r.slice(0, n).replace(/^0+(?=\d)/, ''), kesir: r.slice(n) };
};

/** Sonlu sayı → en kısa ondalık yazımı (`1e21`, `1.5e-7` dâhil). */
const sayidan = (x: number): Ondalik => {
  const [govde, us = '0'] = String(Math.abs(x)).split('e');
  const [a, b = ''] = govde.split('.');
  return sadelestir(x < 0, a + b, a.length + Number(us));
};

/** `"-123.45"` gibi ondalık dize; değilse `null` (sayı uydurulmaz). */
const dizeden = (s: string): Ondalik | null => {
  const m = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(s.trim());
  if (!m) return null;
  const [, isaret, a, b = ''] = m;
  return sadelestir(isaret === '-', a + b, a.length);
};

/** Ondalık noktayı `n` basamak SOLA kaydırır (÷10^n, kesin). */
const bol = (o: Ondalik, n: number): Ondalik => sadelestir(o.eksi, o.tam + o.kesir, o.tam.length - n);

/** Rakam dizesine 1 ekler (`'0999'` → `'1000'`). */
const birEkle = (rakam: string): string => {
  const d = rakam.split('');
  for (let i = d.length - 1; i >= 0; i--) {
    if (d[i] !== '9') {
      d[i] = String(Number(d[i]) + 1);
      return d.join('');
    }
    d[i] = '0';
  }
  return '1' + d.join('');
};

/** İki haneye yarım SIFIRDAN UZAĞA (Intl `halfExpand`): `{tam, kurus}`. */
const ikiHane = (o: Ondalik): { tam: string; kurus: string; sifir: boolean } => {
  const k = o.kesir.padEnd(3, '0');
  let rakam = o.tam + k.slice(0, 2);
  if (k[2] >= '5') rakam = birEkle(rakam);
  const tam = rakam.slice(0, -2).replace(/^0+(?=\d)/, '') || '0';
  const kurus = rakam.slice(-2);
  return { tam, kurus, sifir: /^0+$/.test(rakam) };
};

const govde = (o: Ondalik, dil: ParaDili): { metin: string; sifir: boolean } => {
  const { binlik, ondalik } = AYRAC[dil];
  const { tam, kurus, sifir } = ikiHane(o);
  return { metin: '$' + grupla(tam, binlik) + ondalik + kurus, sifir };
};

const metinOndalik = (o: Ondalik, dil: ParaDili): string => {
  const g = govde(o, dil);
  // −0 ve sıfıra yuvarlanan negatif: `$0.00` (eksi sıfır yok).
  return (o.eksi && !g.sifir ? '-' : '') + g.metin;
};

const isaretliOndalik = (o: Ondalik, dil: ParaDili): string => {
  const g = govde(o, dil);
  return (o.eksi && !g.sifir ? '-' : '+') + g.metin;
};

/** `$10,000.00` / `$10.000,00` · eksi ASCII · her zaman 2 hane · sonlu değilse `—`. */
export const metin = (usd: number, dil: ParaDili): string =>
  Number.isFinite(usd) ? metinOndalik(sayidan(usd), dil) : '—';

/** `+$0.75` / `-$0,75` — sıfırda `+`. */
export const isaretli = (usd: number, dil: ParaDili): string =>
  Number.isFinite(usd) ? isaretliOndalik(sayidan(usd), dil) : '—';

/**
 * Kısa büyüklük. |usd| < 1000: tam dolara AŞAĞI (−∞), ondalıksız (`$999`,
 * -0,75 → `-$1`, -999,49 → `-$1K`). Üstü: bir ondalık, AŞAĞI (−∞); `.0`
 * düşer; negatif 1000.0'a varırsa kademe ATLAR (-$999.950 → `-$1M`),
 * 999.9'a kırpılmaz (kaybı küçük göstermez). Tam kısım Intl gibi "min2"
 * gruplanır: 4 basamak gruplanmaz (`$1000T`), 5+ gruplanır.
 */
export const kisa = (usd: number, dil: ParaDili): string => {
  if (!Number.isFinite(usd)) return '—';
  let x = usd;
  if (Math.abs(x) < 1000) {
    x = Math.floor(x);
    if (x > -1000) return (x < 0 ? '-' : '') + '$' + String(Math.abs(x));
  }
  const o = sayidan(x);
  const harfler = KISA_HARF[dil];
  const rakam = o.tam + o.kesir;
  const kes = (kademe: number): string => {
    const tut = o.tam.length - 3 * kademe + 1;
    const ust = rakam.slice(0, tut);
    // −∞ yönü: negatifte atılan basamaklarda sıfırdan büyük varsa büyüklük bir artar.
    return o.eksi && /[1-9]/.test(rakam.slice(tut)) ? birEkle(ust) : ust;
  };
  let kademe = Math.min(Math.floor((o.tam.length - 1) / 3), harfler.length - 1);
  let onda = kes(kademe);
  if (onda.length > 4 && kademe < harfler.length - 1) {
    kademe += 1;
    onda = kes(kademe);
  }
  const { binlik, ondalik } = AYRAC[dil];
  const tam = onda.slice(0, -1).replace(/^0+(?=\d)/, '') || '0';
  const kesir = onda.slice(-1);
  return (
    (o.eksi ? '-' : '') +
    '$' +
    (tam.length >= 5 ? grupla(tam, binlik) : tam) +
    (kesir !== '0' ? ondalik + kesir : '') +
    harfler[kademe]
  );
};

/**
 * Defter birimi P1X → sanal $ metni (h.34: 100 P1X = 1 $, P1X adı oyuncuya
 * görünmez). Sayı ya da ondalık DİZE alır (2^53'ü aşan defter değeri dize
 * gelir ve sayıya dönmez); okunamayan girdi `—` (sayı uydurulmaz).
 */
export const p1xMetni = (p1x: number | string, dil: ParaDili): string => {
  const o = p1xOndalik(p1x);
  return o ? metinOndalik(bol(o, 2), dil) : '—';
};

/** P1X → işaretli sanal $ (`+$10.00`). */
export const p1xIsaretli = (p1x: number | string, dil: ParaDili): string => {
  const o = p1xOndalik(p1x);
  return o ? isaretliOndalik(bol(o, 2), dil) : '—';
};

const p1xOndalik = (p1x: number | string): Ondalik | null => {
  if (typeof p1x === 'string') return dizeden(p1x);
  return Number.isFinite(p1x) ? sayidan(p1x) : null;
};

/** Ondalık → sayı (kesin dize üzerinden; yalnız kısa biçim için). */
const ondaliktanSayi = (o: Ondalik): number =>
  Number((o.eksi ? '-' : '') + o.tam + (o.kesir ? '.' + o.kesir : ''));

/**
 * P1X → kısa sanal $ (`kisa`): 123456 P1X → EN `$1.2K` · TR `$1,2 B`. CH 1.3
 * kartları ve üst şerit (`formatNumberShort` yerine; RN-p1x-ch 2026-10-08).
 */
export const p1xKisa = (p1x: number | string, dil: ParaDili): string => {
  const o = p1xOndalik(p1x);
  return o ? kisa(ondaliktanSayi(bol(o, 2)), dil) : '—';
};

/**
 * Teminat GİRDİSİ (CH emir ekranları): defter P1X, oyuncu sanal $ yazar.
 * P1X → girdi metni: binliksiz, 2 hane, seçili dilin ondalığı (KARAR 52 i ·
 * K7): 1000 → EN `10.00` · TR `10,00`. Boş ya da okunamayan → `''`.
 */
export const p1xGirdiMetni = (p1x: string | null | undefined, dil: ParaDili): string => {
  const o = p1x ? p1xOndalik(p1x) : null;
  if (!o) return '';
  const { tam, kurus, sifir } = ikiHane(bol(o, 2));
  return (o.eksi && !sifir ? '-' : '') + tam + AYRAC[dil].ondalik + kurus;
};

/**
 * Oyuncunun yazdığı sanal $ → P1X tam sayı dizesi (×100, kuruşun altı
 * AŞAĞI atılır — teminat bakiyeyi aşamaz). `.` ve `,` ikisi de ondalık okunur
 * (iOS `girdiSayisi`); rakam yoksa `''`. `'10'` → `'1000'` · `'0,5'` → `'50'`.
 */
export const girdidenP1x = (girdi: string): string => {
  const temiz = girdi.replace(/[^0-9.,]/g, '');
  const m = /^(\d*)(?:[.,](\d*))?/.exec(temiz);
  const tam = m?.[1] ?? '';
  const kesir = (m?.[2] ?? '').slice(0, 2).padEnd(2, '0');
  if (!/\d/.test(temiz)) return '';
  return (tam + kesir).replace(/^0+(?=\d)/, '');
};

/** Girdi metnini oyuncu yazarken süzer: rakam + tek ondalık ayracı, en çok 2 kesir hanesi. */
export const girdiSuz = (girdi: string, dil: ParaDili): string => {
  const temiz = girdi.replace(/[^0-9.,]/g, '');
  const i = temiz.search(/[.,]/);
  if (i < 0) return temiz.replace(/^0+(?=\d)/, '');
  const tam = temiz.slice(0, i).replace(/^0+(?=\d)/, '');
  const kesir = temiz.slice(i + 1).replace(/[.,]/g, '').slice(0, 2);
  return (tam || '0') + AYRAC[dil].ondalik + kesir;
};
