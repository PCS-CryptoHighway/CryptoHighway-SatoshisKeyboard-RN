/**
 * LFA oyun ekranı metin kapısı (X114-D4-2) — iOS `LFAPlayView` `AppLocale.t` / `AppLocale.plural` eşi.
 *
 * Tablo `dil/{en,tr}.json`: iOS `Localizable.strings` + `.stringsdict`ten üretilir (`dil/uret.mjs`,
 * nöbet `--dogrula`); anahtar kümesi iOS ekran dosyasından çıkarılır, elle yazılmaz. Dil seçimi
 * kabuğunki (`skDil()`). iOS gibi: seçili dilde yoksa EN, o da yoksa anahtarın kendisi.
 * Koç / sensei havuzu ve kademe adları iOS'ta kasıtlı EN sabit (KARAR 69) — bu tabloda yok.
 */
import en from './dil/en.json';
import tr from './dil/tr.json';
import { skDil } from '../../kabuk/dil';
// `%@` / `%N$@` / `%d` tek biçimleyiciden (konumlu biçim yasası, `sayi/__tests__/konumluBicim`).
import { bicimle } from '../../terminal/dil';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en, tr };
const dil = (): 'en' | 'tr' => (skDil() === 'tr' ? 'tr' : 'en');

export const oyunT = (anahtar: string): string => TABLO[dil()][anahtar] ?? TABLO.en[anahtar] ?? anahtar;

export const oyunTf = (anahtar: string, ...degerler: Array<string | number>): string =>
  bicimle(oyunT(anahtar), ...degerler);

/**
 * iOS `AppLocale.plural(anahtar, değerler…)`: kategori `n`den — EN ve TR CLDR kuralı n === 1 → `one`,
 * gerisi `other`. Değerler iOS çağrısındaki sırayla verilir (ör. `lfa.sensei.daysOnWatch` →
 * ("3", 3, ad): `%1$@` gün metni, `%2$d` kategori sayısı, `%3$@` ad).
 */
export const oyunCogul = (anahtar: string, n: number, ...degerler: Array<string | number>): string => {
  const k = `${anahtar}#${n === 1 ? 'one' : 'other'}`;
  return bicimle(k in TABLO[dil()] || k in TABLO.en ? oyunT(k) : oyunT(anahtar), ...degerler);
};

/** Test ve sözleşme için. */
export const OYUN_DIL_TABLOSU = TABLO;
