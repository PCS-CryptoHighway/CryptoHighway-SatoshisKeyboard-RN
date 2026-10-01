/**
 * Sezon ekranlarının dili (A-19) — `dil/{en,tr}.json`, iOS `origin/sk`
 * `Localizable.strings`ten `dil/cikar.mjs` ile üretilir (ortak kataloğa yazılmaz).
 *
 * `sT(anahtar, varsayilan, ...degerler)` = iOS `AppLocale.t(_:value:, args…)`:
 * anahtar yoksa varsayılan basılır (sessiz boşluk yok), değerler
 * `String(format:)` kuralıyla yerleşir. Dil seçimi i18next'inki (A-10 `skDil`).
 */
import { skDil } from '../../kabuk/dil';
import { bicimle } from './bicim';
import en from './dil/en.json';
import tr from './dil/tr.json';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

export const sezonDili = (): 'en' | 'tr' => (skDil() === 'tr' ? 'tr' : 'en');

export const sT = (anahtar: string, varsayilan: string, ...degerler: Array<string | number>): string => {
  const kalip = TABLO[sezonDili()][anahtar] ?? TABLO.en[anahtar] ?? varsayilan;
  return degerler.length ? bicimle(kalip, ...degerler) : kalip;
};
