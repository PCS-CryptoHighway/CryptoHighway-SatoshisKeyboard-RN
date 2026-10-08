/**
 * SK kabuğunun dili — DÜZ anahtar tablosu (A-10).
 *
 * Neden `react-i18next`in kataloğu değil: `sk.*` anahtarları noktalı ve iç içe
 * DEĞİL (`sk.cip.signal` yaprak, `sk.cip.signal.board` de yaprak); i18next'in
 * `keySeparator: '.'` ağacı bunu taşıyamaz. Tablo `dil/{en,tr}.json`, iOS
 * `Localizable.strings`ten üretilir (`tools/sk-kabuk/dil-cikar.mjs`); kalıcı
 * ev Server (S-A2). Dil seçimi yine i18next'inkidir — iki dil kaynağı yok,
 * iki DEPO var.
 *
 * `skT(anahtar, varsayilan)` = iOS `AppLocale.t(_:value:)`: anahtar yoksa
 * varsayılan basılır, sessiz boşluk olmaz.
 */
import i18next from 'i18next';
import en from './dil/en.json';
import tr from './dil/tr.json';
import { sayiEkiDuzelt } from '../sayi/turkceSayiEki';

const TABLO: Record<string, Record<string, string>> = { en, tr };

export const skDil = (): string => {
  const kod = (i18next.language ?? 'en').toLowerCase();
  return kod.startsWith('tr') ? 'tr' : 'en';
};

export const skT = (anahtar: string, varsayilan: string): string =>
  TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar] ?? varsayilan;

/** `%d` biçimli tek sayı (iOS `String(format:)` karşılığı, yalnız `%d`). */
export const skTf = (anahtar: string, varsayilan: string, sayi: number): string =>
  sayiEkiDuzelt(skT(anahtar, varsayilan), [sayi], skDil()).replace('%d', String(sayi));
