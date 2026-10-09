/**
 * Terminalin dili (A-9) — kabuğun `skT` kalıbı: DÜZ anahtar tablosu.
 *
 * Tablo `dil/{en,tr}.json` iOS `Localizable.strings`ten ÜRETİLİR
 * (`araclar/ayna.mjs`, `sk.terminal.*` · `sk.rozet.*` · `sk.zaman.*`); elle
 * yazılmaz. iOS'ta karşılığı olmayan birkaç dürüst durum satırı
 * `dil/yerli.json`da, kaynağıyla. Dil seçimi kabuğunki (`skDil`): iki dil
 * kaynağı yok.
 *
 * Biçim: iOS `String(format:)` karşılığı — `%@` ve `%d` SIRAYLA doldurulur.
 */
import { skDil } from '../kabuk/dil';
import en from './dil/en.json';
import tr from './dil/tr.json';
import yerli from './dil/yerli.json';
import { sayiEkiDuzelt } from '../sayi/turkceSayiEki';

const TABLO: Record<'en' | 'tr', Record<string, string>> = {
  en: { ...(en as Record<string, string>), ...yerli.en },
  tr: { ...(tr as Record<string, string>), ...yerli.tr },
};

/** iOS `AppLocale.t(_:value:)`: anahtar yoksa EN, o da yoksa varsayılan. */
export const tT = (anahtar: string, varsayilan = anahtar): string =>
  TABLO[skDil() === 'tr' ? 'tr' : 'en'][anahtar] ?? TABLO.en[anahtar] ?? varsayilan;

/** `%@` / `%d` yer tutucularını sırayla, `%N$@` / `%N$d` konumla doldurur (Blok 164b). */
export const bicimle = (kalip: string, ...degerler: Array<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(kalip, degerler, skDil()).replace(/%(?:(\d+)\$)?([@d])/g, (yer, konum: string | undefined, tur: string) => {
    const d = degerler[konum ? Number(konum) - 1 : sira++];
    if (d === undefined) return yer;
    return tur === 'd' && typeof d === 'number' ? String(Math.trunc(d)) : String(d);
  });
};

export const tTf = (anahtar: string, ...degerler: Array<string | number>): string =>
  bicimle(tT(anahtar), ...degerler);

/** Testler için: tablodaki anahtar sayısı (EN = TR ölçümü). */
export const dilAnahtarlari = (dil: 'en' | 'tr'): string[] => Object.keys(TABLO[dil]);
