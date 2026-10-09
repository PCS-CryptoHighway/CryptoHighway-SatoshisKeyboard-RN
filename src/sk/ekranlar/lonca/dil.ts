/**
 * Lonca dili — iOS `AppLocale.t` karşılığı, dilimin KENDİ tablosundan (A-20).
 *
 * Tablo `dil/{en,tr}.json`, iOS `Localizable.strings`ten üretilir
 * (`sozlesme/cikar.mjs`; ortak JSON'a yazılmaz — ANDROID-PARITE §2). Dil
 * seçimi kabuğunki (`skDil()`, i18next): iki dil kaynağı yok, iki depo var.
 *
 * Biçim: iOS `String(format:)` / `AppLocale.t(_:_ args)` gibi `%@` ve `%d`
 * yer tutucuları SIRAYLA, `%N$@` / `%N$d` KONUMLA doldurulur. Anahtar tabloda yoksa EN'e, o da yoksa
 * anahtarın kendisine düşer — sessiz boşluk yok; test her kullanılan
 * anahtarın iki dilde de VAR olduğunu ölçer.
 */
import en from './dil/en.json';
import tr from './dil/tr.json';
import { skDil } from '../../kabuk/dil';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

export const lonca = (anahtar: string, ...degerler: (string | number)[]): string => {
  const ham = TABLO[skDil() as 'en' | 'tr']?.[anahtar] ?? TABLO.en[anahtar] ?? anahtar;
  let sira = 0;
  // `%N$@` / `%N$d` konumla (iOS `String(format:)`; Blok 164b — `orders.presence.*` · `orderhub.*` indisli).
  return sayiEkiDuzelt(ham, degerler, skDil()).replace(/%(?:(\d+)\$)?(@|d|ld|lld)/g, (eslesme, konum: string | undefined) => {
    const i = konum ? Number(konum) - 1 : sira++;
    return i < degerler.length ? String(degerler[i]) : eslesme;
  });
};

/** Test için: bir anahtarın iki tabloda da olup olmadığı. */
export const loncaAnahtariVar = (anahtar: string): boolean => anahtar in TABLO.en && anahtar in TABLO.tr;
