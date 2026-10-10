/**
 * İLERLEME diliminin dili (A-18) — iOS `AppLocale.t(_:…)` + `TallyMetin.t`.
 *
 * Tablo `dil/{en,tr}.json`, iOS `Localizable.strings` + `Tally.strings`ten
 * `kaynak/cikar.mjs` ile ÜRETİLİR (elle yazılmaz; `--dogrula` nöbeti). Dil
 * seçimi i18next'inki (kabuğun `skDil()` kuralı): `tr*` → tr, gerisi en.
 *
 * Anahtar yoksa ANAHTARIN KENDİSİ basılır (iOS `localizedString` davranışı)
 * ve `dil.test` her kullanılan anahtarın iki tabloda da olduğunu ölçer —
 * sessiz boşluk ya da uydurma metin yok.
 */
import i18next from 'i18next';
import en from './dil/en.json';
import tr from './dil/tr.json';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

export const dilKodu = (): 'en' | 'tr' => {
  const kod = (i18next.language ?? 'en').toLowerCase();
  return kod.startsWith('tr') ? 'tr' : 'en';
};

/**
 * iOS `String(format:)` — yalnız bu tablonun kullandığı biçimler:
 * `%d` · `%@` · `%1$d` · `%2$@` · `%%`. Konumlu ve sıralı karışık gelmez.
 */
export const bicimle = (sablon: string, degerler: ReadonlyArray<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(sablon, degerler, dilKodu()).replace(/%(?:(\d+)\$)?([d@%])/g, (_, konum: string | undefined, tur: string) => {
    if (tur === '%') return '%';
    const ix = konum ? Number(konum) - 1 : sira++;
    const d = degerler[ix];
    if (d === undefined) return '';
    return tur === 'd' ? String(Math.trunc(Number(d))) : String(d);
  });
};

/** Anahtarın düz metni (biçimsiz). */
export const ham = (anahtar: string): string =>
  TABLO[dilKodu()][anahtar] ?? TABLO.en[anahtar] ?? anahtar;

/** iOS `AppLocale.t(anahtar, değerler…)`. */
export const t = (anahtar: string, ...degerler: Array<string | number>): string =>
  degerler.length ? bicimle(ham(anahtar), degerler) : ham(anahtar);

/**
 * iOS `AppLocale.plural(anahtar, n, değerler…)` — stringsdict çoğulu (`kaynak/cikar.mjs`
 * `COGULLAR`, tabloda `anahtar#one` · `anahtar#other`). Kategori EN ve TR CLDR kuralı:
 * n === 1 → one, gerisi other. `n` biçimin ilk değeridir (iOS'ta da öyle).
 */
export const cogul = (anahtar: string, n: number, ...degerler: Array<string | number>): string =>
  bicimle(ham(`${anahtar}#${n === 1 ? 'one' : 'other'}`), [n, ...degerler]);

/**
 * Çoğul jetonunun argüman konumu (iOS stringsdict `%N$#@ad@`); listede yoksa 1 (`%1$#@…@`
 * ya da konumsuz ilk jeton). Test `__tests__/dil.test.ts` iOS stringsdict'le ölçer.
 */
export const COGUL_KONUM: Readonly<Record<string, number>> = { 'a11y.relics.owned': 2 };

/**
 * iOS `AppLocale.plural(anahtar, değerler…)` birebir (Blok 164b): kategori jetonun kendi
 * argümanından (`COGUL_KONUM`) seçilir — `a11y.relics.owned` (sahip, 5) her zaman "5 relics".
 */
export const cogulT = (anahtar: string, ...degerler: Array<string | number>): string => {
  const n = Number(degerler[(COGUL_KONUM[anahtar] ?? 1) - 1]);
  return bicimle(ham(`${anahtar}#${n === 1 ? 'one' : 'other'}`), degerler);
};

/** Tablonun ham hâli (test). */
export const DIL_TABLOSU = TABLO;
