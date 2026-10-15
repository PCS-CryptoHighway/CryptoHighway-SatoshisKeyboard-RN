/**
 * Deneme çipinin metni (Blok 268). EN web `w-trial-221` `src/i18n/en/appbar.json` `trial*` ile AYNI;
 * TR web `tr/appbar.json`dan. Anahtarlar `sk.bar.trial*` (iOS 267 ile aynı ad). Kabuk tablosuna
 * (`kabuk/dil/*.json`, iOS `Localizable.strings` üretimi) eklenmez: o tablo iOS'tan üretilir ve iOS
 * 267 sk'ye inmeden bu anahtarlar orada yok. TR satırları KARAR 81 onaysız listesindedir (DURUM).
 */
import { skDil } from '../kabuk/dil';

const TABLO: Record<'en' | 'tr', Record<string, string>> = {
  en: {
    'sk.bar.trial': 'TRIAL',
    'sk.bar.trial.ends': 'TRIAL ENDS',
    'sk.bar.trial.aria': 'Your first 30 minutes',
  },
  tr: {
    'sk.bar.trial': 'DENEME',
    'sk.bar.trial.ends': 'DENEME BİTİYOR',
    'sk.bar.trial.aria': 'İlk 30 dakikan',
  },
};

export const DENEME_ANAHTARLARI = Object.keys(TABLO.en);

export const denemeT = (anahtar: string, varsayilan: string): string =>
  TABLO[skDil() as 'en' | 'tr']?.[anahtar] ?? TABLO.en[anahtar] ?? varsayilan;
