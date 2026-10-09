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
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

type Tablo = Record<string, string>;
const TABLO: Record<'en' | 'tr', Tablo> = {
  en: { ...(en as Tablo), ...(android.en as Tablo) },
  tr: { ...(tr as Tablo), ...(android.tr as Tablo) },
};

/** iOS `AppLocale.t(_:)`: anahtar yoksa EN, o da yoksa verilen varsayılan. */
export const aT = (anahtar: string, varsayilan: string = anahtar): string =>
  TABLO[skDil() as 'en' | 'tr']?.[anahtar] ?? TABLO.en[anahtar] ?? varsayilan;

/** iOS `String(format:)` — `%d` · `%@` sırayla, `%N$d` · `%N$@` konumla (Blok 164b). */
export const aTf = (anahtar: string, varsayilan: string, ...degerler: Array<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(aT(anahtar, varsayilan), degerler, skDil()).replace(/%(?:(\d+)\$)?[d@]/g, (_, konum: string | undefined) =>
    String(degerler[konum ? Number(konum) - 1 : sira++] ?? ''),
  );
};

/** Tarih/sayı biçimi için BCP-47 dil etiketi (iOS `DateFormatter` cihaz yereli; burada uygulama dili). */
export const ayarYereli = (): string => (skDil() === 'tr' ? 'tr-TR' : 'en-US');

/**
 * Cihazın saat dilimi — işletim sisteminin HAM değeri (`RNLocalize.getTimeZone()`;
 * iOS `TimeZone.current.identifier` ile aynı kural). İstemci dönüştürmez,
 * varsayılan UYDURMAZ: `GMT+03:00` · `+03:00` · `UTC` · IANA hepsini Server
 * `timezoneSchema` normalleştirir (Server-4 `sk-cihaz` 4811d5b6; okunamayan
 * değer 400). Okunamazsa `undefined` → çağıran alanı GÖNDERMEZ.
 * Tek kural: tercih yazımı (A-15) ve cihaz kaydı (`usePushNotification`) bunu okur.
 */
export const saatDilimi = (): string | undefined => {
  let tz: unknown;
  try {
    tz = RNLocalize.getTimeZone();
  } catch {
    return undefined;
  }
  return typeof tz === 'string' && tz.trim().length > 0 ? tz.trim() : undefined;
};
