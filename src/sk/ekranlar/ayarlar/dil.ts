/**
 * A-15 · Ayarlar + istatistik dili — düz anahtar tablosu.
 *
 * `dil/{en,tr}.json` iOS `Localizable.strings`ten ÜRETİLİR (`dil/uret.mjs`,
 * `--dogrula` nöbeti); anahtar adları iOS'unkiyle birebir. Dil seçimi SK
 * kabuğununki (`skDil()` = i18next) — iki dil kaynağı yok.
 *
 * `dil/android.json` DAR geçersiz kılmadır: iOS metni platformu adıyla
 * anıyor ("iOS asks next, and iOS asks once", "Ask iOS now", "iOS Settings").
 * Android'de o cümle yanlış olurdu — yalnız platform adı ve Android'de olmayan
 * yan cümle (yerel hatırlatmalar; bkz. `BildirimAyarlari` GAME REMINDERS)
 * çıkar. Liste test ile kilitli: her anahtar üretilen tabloda var, hiçbir
 * değer "iOS" demez.
 */
import en from './dil/en.json';
import tr from './dil/tr.json';
import android from './dil/android.json';
import * as RNLocalize from 'react-native-localize';
import { skDil } from '../../kabuk/dil';

type Tablo = Record<string, string>;
const TABLO: Record<'en' | 'tr', Tablo> = {
  en: { ...(en as Tablo), ...(android.en as Tablo) },
  tr: { ...(tr as Tablo), ...(android.tr as Tablo) },
};

/** iOS `AppLocale.t(_:)`: anahtar yoksa EN, o da yoksa verilen varsayılan. */
export const aT = (anahtar: string, varsayilan: string = anahtar): string =>
  TABLO[skDil() as 'en' | 'tr']?.[anahtar] ?? TABLO.en[anahtar] ?? varsayilan;

/** iOS `String(format:)` — yalnız `%d` ve `%@` (sırayla). */
export const aTf = (anahtar: string, varsayilan: string, ...degerler: Array<string | number>): string => {
  let i = 0;
  return aT(anahtar, varsayilan).replace(/%(?:\d+\$)?[d@]/g, () => String(degerler[i++] ?? ''));
};

/** Tarih/sayı biçimi için BCP-47 dil etiketi (iOS `DateFormatter` cihaz yereli; burada uygulama dili). */
export const ayarYereli = (): string => (skDil() === 'tr' ? 'tr-TR' : 'en-US');

/**
 * Server `timezoneSchema` IANA `Bölge/Yer` ister; `UTC`/`GMT` aynı bölgenin `Etc/` adıdır.
 * Tek kural: tercih yazımı (A-15) ve cihaz kaydı (`usePushNotification`) bunu okur.
 */
export const saatDilimi = (): string => {
  const tz = RNLocalize.getTimeZone();
  return /^(UTC|GMT)$/.test(tz) ? `Etc/${tz}` : tz;
};
