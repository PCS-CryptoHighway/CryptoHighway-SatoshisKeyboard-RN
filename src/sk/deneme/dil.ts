/**
 * Deneme çipinin metni (Blok 268). EN web `w-trial-221` `src/i18n/en/appbar.json` `trial*` ile AYNI;
 * TR web `tr/appbar.json`dan; tablo `dil/{en,tr}.json`. Anahtarlar `sk.bar.trial*` (iOS 267 ile aynı ad). Kabuk tablosuna
 * (`kabuk/dil/*.json`, iOS `Localizable.strings` üretimi) eklenmez: o tablo iOS'tan üretilir ve iOS
 * 267 sk'ye inmeden bu anahtarlar orada yok. TR 3 satır ONAYLI (onay 21, `DENETIM-TR-ONAY-21`; web TR ile bayt bayt).
 *
 * Blok 279 (T6): sinema anahtarları `sk.deneme.*` iOS T5 `Localizable.strings` ile bayt bayt (EN = web
 * `fx:trialUnlock*`/`trialEnd*` · `forge:tier.look.*` · `terminalScreen:server.closed`; web Blok 293'ten beri istisnasız);
 * TR onay 27 + 28: 22 satır onaylı (iOS ile bayt bayt); onaysız defter `tools/i18n/deneme279_onaysiz_tr.txt` boş. Biçim iOS'unki: `%@` metin, `%d` sayı.
 */
import { skDil } from '../kabuk/dil';
import { sayiEkiBicimle } from '../sayi/turkceSayiEki';
import en from './dil/en.json';
import tr from './dil/tr.json';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

export const DENEME_ANAHTARLARI = Object.keys(TABLO.en);

export const denemeT = (anahtar: string, varsayilan: string): string =>
  TABLO[skDil() as 'en' | 'tr']?.[anahtar] ?? TABLO.en[anahtar] ?? varsayilan;

/** iOS `String(format:)` karşılığı, tek argüman: `%@` metin · `%d` sayı (TR sayı eki `sayiEkiBicimle`de). */
export const denemeTf = (anahtar: string, varsayilan: string, arg: string | number): string =>
  sayiEkiBicimle(denemeT(anahtar, varsayilan), [arg], skDil());
