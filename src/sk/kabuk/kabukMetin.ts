/**
 * Kabuğun YERLİ metni — iOS `SKKabukMetin` (9c31896f) aynası.
 *
 * iOS bu metinleri `Localizable`dan değil kendi tablosundan (`SKKabuk.strings`)
 * okur ve EN kanonik yedeği taşır. RN'de tablo uygulamanın kataloğundadır
 * (`src/localization/locales/{en,tr}.json` › `kabuk.*`); dil seçimi kabuğun
 * `skDil()`i (i18next'in dili). Aynalı `sk.*` düz tablosuna (`dil/{en,tr}.json`,
 * iOS 136c2ff5'ten üretilir) GİRMEZ — iOS'ta da aynaya girmez.
 */
import en from '../../localization/locales/en.json';
import tr from '../../localization/locales/tr.json';
import { skDil } from './dil';

/** EN KANONİK yedek — iOS `SKKabukMetin.enYedek` ile birebir (nöbet K5 ölçer). */
const EN_YEDEK: Record<string, string> = {
  'kabuk.kapi.kapali': 'CLOSED',
  'kabuk.kapi.ipucu': 'Closed on the server right now',
};

const yaprak = (d: unknown, anahtar: string): string | undefined => {
  let cur: unknown = d;
  for (const p of anahtar.split('.')) {
    if (typeof cur !== 'object' || cur === null || !(p in cur)) return undefined;
    cur = (cur as Record<string, unknown>)[p];
  }
  return typeof cur === 'string' ? cur : undefined;
};

/** iOS `SKKabukMetin.t(_:)` — seçili dil → EN tablo → EN yedek → anahtar. */
export const kabukMetin = (anahtar: string): string =>
  yaprak(skDil() === 'tr' ? tr : en, anahtar) ?? yaprak(en, anahtar) ?? EN_YEDEK[anahtar] ?? anahtar;
