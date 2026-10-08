/**
 * Sosyal diliminin metni (A-14) — iOS `Localizable.strings`ten ÜRETİLİR
 * (`sozlesme/uret.js` → `dil/{en,tr}.json`; elle yazılmaz).
 *
 * Anahtarlar iOS'unkiyle aynı (`chat.*`, `dm.*`, `page.chat`, `page.dm*`):
 * ikinci bir ad doğmaz, iOS metni değişince `--dogrula` kırmızı yanar.
 * Ortak katalogdan (`src/localization`) ve kabuğun tablosundan AYRI depo —
 * dil SEÇİMİ yine i18next'inkidir (kabuk `skT` emsali). Kalıcı ev Server
 * i18n (S-A2).
 *
 * `sosyalT(k)` = iOS `AppLocale.t(k)`: TR yoksa EN, o da yoksa anahtarın
 * kendisi (sessiz boşluk yok; `dil.test` her kullanılan anahtarın iki
 * tabloda da olduğunu sayar).
 */
import i18next from 'i18next';
import en from './dil/en.json';
import tr from './dil/tr.json';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

export const sosyalDil = (): 'en' | 'tr' =>
  (i18next.language ?? 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en';

export const sosyalT = (anahtar: string): string =>
  TABLO[sosyalDil()][anahtar] ?? TABLO.en[anahtar] ?? anahtar;

/** iOS `String(format: AppLocale.t(k), x)` — tek `%@`. */
export const sosyalTf = (anahtar: string, deger: string): string =>
  sayiEkiDuzelt(sosyalT(anahtar), [deger], sosyalDil()).replace('%@', deger);

/** Testler için: iki tablonun anahtarları. */
export const SOSYAL_DIL_TABLOSU = TABLO;
