/**
 * Daily Return (a) dili — düz anahtar tablosu (Blok 100).
 *
 * `dil/{en,tr}.json` iOS `Localizable.strings`ten ÜRETİLİR (`dil/uret.mjs`;
 * nöbet `tools/nobet/gunluk_donus.py` D7 iOS 4189979e ile birebir ölçer); anahtar
 * adları iOS'unkiyle aynı. Dil seçimi SK kabuğununki (`skDil()` = i18next).
 */
import en from './dil/en.json';
import tr from './dil/tr.json';
import { skDil } from '../../kabuk/dil';
import { sayiEkiBicimle } from '../../sayi/turkceSayiEki';

type Tablo = Record<string, string>;
const TABLO: Record<'en' | 'tr', Tablo> = { en: en as Tablo, tr: tr as Tablo };

/** iOS `AppLocale.t(_:)`: anahtar yoksa EN, o da yoksa anahtarın kendisi. */
export const dT = (anahtar: string): string => TABLO[skDil() as 'en' | 'tr']?.[anahtar] ?? TABLO.en[anahtar] ?? anahtar;

/**
 * iOS `AppLocale.t(_:_:)` (`String(format:)`) — `%d` · `%@` · konumlu `%n$d`/`%n$@`
 * (Blok 115: TR `daily.nudge.momentum` argümanları `%1$d … %3$d … %2$d` sırasıyla
 * kullanır). TR sayı eki Blok 109 kapısından (`sayiEkiBicimle`).
 */
export const dTf = (anahtar: string, ...degerler: Array<string | number>): string =>
  sayiEkiBicimle(dT(anahtar), degerler, skDil());
