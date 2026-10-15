/**
 * BOARDS dili — düz anahtar tablosu (Blok 110).
 *
 * `dil/{en,tr}.json` Server i18n evinden (Blok 214 Server 206 02904ccb · Blok 179 Server 180 220571a1 ← Blok 127 da66ca27 `boards` +
 * `kesimKayit`; önce Blok 104 4636f503) ÜRETİLİR (`dil/uret.mjs`; `--dogrula` iOS 2fc7dabd (önce 792aa12e · 93907ef7) ile de
 * bayt bayt ölçer, nöbet `tools/nobet/tahta_serit.py` B6). Anahtar adları
 * iOS'unkiyle aynı. Dil seçimi SK kabuğununki (`skDil()` = i18next).
 * Ortak üç kaynak burada DEĞİL: `sk.m3.durum.*` + `sk.cekmece.boards` kabuk
 * tablosundan (`skT`), "cutoff in" terminal tablosundan (`tT`).
 */
import en from './dil/en.json';
import tr from './dil/tr.json';
import { skDil } from '../kabuk/dil';
import { sayiEkiDuzelt } from '../sayi/turkceSayiEki';

type Tablo = Record<string, string>;
const TABLO: Record<'en' | 'tr', Tablo> = { en: en as Tablo, tr: tr as Tablo };

/** iOS `AppLocale.t(_:)`: anahtar yoksa EN, o da yoksa anahtarın kendisi. */
export const tahtaT = (anahtar: string): string =>
  TABLO[skDil() === 'tr' ? 'tr' : 'en'][anahtar] ?? TABLO.en[anahtar] ?? anahtar;

/** iOS `AppLocale.t(_:_:)` (`String(format:)`) — `%@` sırayla, `%N$@` konumla. */
export const tahtaTf = (anahtar: string, ...degerler: Array<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(tahtaT(anahtar), degerler, skDil()).replace(/%(?:(\d+)\$)?@/g, (_, konum: string | undefined) =>
    String(degerler[konum ? Number(konum) - 1 : sira++] ?? ''),
  );
};

/**
 * iOS `AppLocale.plural(anahtar, metin, n)` (iOS 178 `Localizable.stringsdict`; RN Blok 179): Server
 * `K_one` · `K_other` → tabloda `K#one` · `K#other` (`dil/uret.mjs`). Kategori `n`den — EN ve TR CLDR
 * kuralı n === 1 → `one`, gerisi `other`. `n` biçime girmez; değerler `tahtaTf` gibi doldurulur.
 */
export const tahtaCogulTf = (anahtar: string, n: number, ...degerler: Array<string | number>): string => {
  const k = `${anahtar}#${n === 1 ? 'one' : 'other'}`;
  return k in TABLO.en ? tahtaTf(k, ...degerler) : tahtaTf(anahtar, ...degerler);
};

/** Tablonun ham hâli (test). */
export const DIL_TABLOSU = TABLO;
