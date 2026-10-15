/**
 * Deneme çipinin metni (Blok 268). EN web `w-trial-221` `src/i18n/en/appbar.json` `trial*` ile AYNI;
 * TR web `tr/appbar.json`dan; tablo `dil/{en,tr}.json`. Anahtarlar `sk.bar.trial*` (iOS 267 ile aynı ad). Kabuk tablosuna
 * (`kabuk/dil/*.json`, iOS `Localizable.strings` üretimi) eklenmez: o tablo iOS'tan üretilir ve iOS
 * 267 sk'ye inmeden bu anahtarlar orada yok. TR 3 satır ONAYLI (onay 21, `DENETIM-TR-ONAY-21`; web TR ile bayt bayt).
 */
import { skDil } from '../kabuk/dil';
import en from './dil/en.json';
import tr from './dil/tr.json';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

export const DENEME_ANAHTARLARI = Object.keys(TABLO.en);

export const denemeT = (anahtar: string, varsayilan: string): string =>
  TABLO[skDil() as 'en' | 'tr']?.[anahtar] ?? TABLO.en[anahtar] ?? varsayilan;
