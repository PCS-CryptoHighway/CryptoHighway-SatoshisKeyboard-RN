/**
 * TRAIN metin kapısı (Blok 519) — iOS `AppLocale.t` karşılığı.
 *
 * Tablo `dil/{en,tr}.json`, iOS `origin/sk` `Localizable.strings`in Train'in
 * okuduğu satırları (üretici `dil/cikar.mjs`, nöbet `--dogrula`). Dil seçimi
 * kabuğunki (`skDil()`). Seçili dilde yoksa EN, o da yoksa anahtar.
 * Ders başlığı, vaat, kilit koşulu SUNUCUDAN dilli gelir (`Accept-Language`);
 * bu tablo onları taşımaz.
 */
import en from './dil/en.json';
import tr from './dil/tr.json';
import { skDil } from '../../kabuk/dil';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };

const dil = (): 'en' | 'tr' => (skDil() === 'tr' ? 'tr' : 'en');

export const t = (anahtar: string): string => TABLO[dil()][anahtar] ?? TABLO.en[anahtar] ?? anahtar;

/** iOS `String(format:)`: `%@` · `%d` · konumlu `%N$@` · kaçış `%%` → `%` (X206). */
export const tf = (anahtar: string, ...degerler: Array<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(t(anahtar), degerler, skDil()).replace(/%%|%(?:(\d+)\$)?[d@]/g, (m, konum: string | undefined) => {
    if (m === '%%') return '%';
    const i = konum ? Number(konum) - 1 : sira++;
    return i < degerler.length ? String(degerler[i]) : m;
  });
};

/** iOS `AppLocale.plural` — kategori `n`den (EN/TR: 1 → one, gerisi other). */
export const cogulTf = (anahtar: string, n: number, ...degerler: Array<string | number>): string => {
  const k = `${anahtar}#${n === 1 ? 'one' : 'other'}`;
  return k in TABLO[dil()] || k in TABLO.en ? tf(k, ...degerler) : tf(anahtar, ...degerler);
};

export const DIL_TABLOSU = TABLO;
