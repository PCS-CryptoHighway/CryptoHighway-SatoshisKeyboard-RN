/**
 * SK PACKS dili (A-24) — iOS `AppLocale.t("sk.paket.*", value:)`.
 *
 * Tablo kendi klasöründe (`dil/{en,tr}.json`, `araclar/ayna.mjs` iOS
 * `Localizable.strings`ten üretir ve `--dogrula` ile bekçiler); ortak kabuk
 * tablosuna yazılmaz. Dil SEÇİMİ kabuğunkidir (`skDil`, i18next) — iki kaynak
 * yok. Anahtar yoksa varsayılan basılır (iOS `value:`), sessiz boşluk olmaz.
 */
import { skDil } from '../kabuk/dil';
import en from './dil/en.json';
import tr from './dil/tr.json';

const TABLO: Record<string, Record<string, string>> = { en, tr };

export const paketDili = skDil;

export const paketT = (anahtar: string, varsayilan: string): string =>
  TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar] ?? varsayilan;
