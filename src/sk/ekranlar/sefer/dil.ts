/**
 * SEFER + HUNT metin kapısı (A-22) — iOS `SeferMetin` / `HuntMetin` karşılığı.
 *
 * Tablo `dil/{en,tr}.json` (iOS `Sefer.strings` + `Hunt.strings`, üretici
 * `dil/cikar.mjs`, nöbet `--dogrula`). Dil seçimi kabuğunki (`skDil()`):
 * iki dil kaynağı yok. iOS gibi: seçili dilde anahtar yoksa EN, o da yoksa
 * anahtarın kendisi — sessiz boşluk olmaz.
 *
 * ⚠ ORAN, EŞİK VE PENCERE BU TABLODA YOKTUR: sunucunun katalogundan gelir
 *   (`GET /sefer/durum`). Tablo yalnız ADLARI ve LORE'u taşır.
 */
import en from './dil/en.json';
import tr from './dil/tr.json';
import { skDil } from '../../kabuk/dil';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

export const t = (anahtar: string): string => {
  const dil = skDil() === 'tr' ? 'tr' : 'en';
  return TABLO[dil][anahtar] ?? TABLO.en[anahtar] ?? anahtar;
};

/**
 * iOS `String(format:)`in bu tabloda geçen iki biçimi: `%d` (tam sayı) ve
 * `%@` (hazır dize); konumlu `%N$d` / `%N$@` (Blok 164b). Sıra korunur; fazladan
 * yer tutucu olduğu gibi kalır.
 */
export const tf = (anahtar: string, ...degerler: Array<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(t(anahtar), degerler, skDil()).replace(/%(?:(\d+)\$)?[d@]/g, (m, konum: string | undefined) => {
    const i = konum ? Number(konum) - 1 : sira++;
    return i < degerler.length ? String(degerler[i]) : m;
  });
};

/** Test ve sözleşme için: iki dilin anahtar kümesi. */
export const DIL_TABLOSU = TABLO;
