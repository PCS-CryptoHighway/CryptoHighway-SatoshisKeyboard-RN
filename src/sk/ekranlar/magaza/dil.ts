/**
 * Mağazanın dili (A-16) — düz anahtar tablosu, iOS `Localizable.strings`ten.
 *
 * Neden ayrı tablo: iOS anahtarları noktalı ve iç içe değil (`purchase.tab.gold`
 * yaprak, `purchase.tab` de başka anahtarların öneki); i18next ağacı bunu
 * taşıyamaz (A-10 `sk/kabuk/dil.ts` gerekçesi). Tablo `dil/{en,tr}.json`,
 * üreticisi `dil/cikar.mjs` — anahtar listesi bu klasörün `mT/mTf`
 * çağrılarından okunur. Dil seçimi i18next'inkidir (uygulama dili).
 *
 * `mT(anahtar, ...degerler)` = iOS `AppLocale.t` + `String(format:)`:
 * `%@` · `%d` · `%1$@` · `%2$d` biçimleri sırayla/konumla doldurulur.
 * Anahtar tabloda yoksa ANAHTARIN KENDİSİ basılır (sessiz boşluk yok; test
 * tablo ↔ kod eşliğini ayrıca kilitler).
 */
import i18next from 'i18next';
import en from './dil/en.json';
import tr from './dil/tr.json';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

export const magazaDili = (): 'en' | 'tr' =>
  (i18next.language ?? 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en';

/** iOS `String(format:)` — `%@`, `%d`, `%n$@`, `%n$d`, `%%`. */
export const bicimle = (kalip: string, degerler: ReadonlyArray<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(kalip, degerler, magazaDili()).replace(/%(?:(\d+)\$)?([@d%])/g, (_, konum: string | undefined, tur: string) => {
    if (tur === '%') return '%';
    const i = konum ? Number(konum) - 1 : sira++;
    const v = degerler[i];
    if (v === undefined) return '';
    return tur === 'd' ? String(Math.trunc(Number(v))) : String(v);
  });
};

export const mT = (anahtar: string, ...degerler: Array<string | number>): string => {
  const kalip = TABLO[magazaDili()][anahtar] ?? TABLO.en[anahtar] ?? anahtar;
  return degerler.length ? bicimle(kalip, degerler) : kalip;
};

/** Biçimli çağrının okunur adı (iOS `String(format: AppLocale.t(k), …)`). */
export const mTf = mT;

/** Tablodaki anahtarlar (test: kod ↔ tablo eşliği). */
export const tabloAnahtarlari = (dil: 'en' | 'tr'): string[] => Object.keys(TABLO[dil]);
