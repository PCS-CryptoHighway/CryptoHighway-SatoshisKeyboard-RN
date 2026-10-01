/**
 * UYANIŞIN METİN KAPISI (A-8) — iOS `SKUyanisMetin` karşılığı.
 *
 * Tablo `dil/{en,tr}.json`, iOS `SKUyanis.strings` (+ `sk.iz.*`, `common.cancel`)
 * aynasıdır (`tools/sk-uyanis/ayna.mjs`; elle düzenlenmez). Ayrı tablo, bilerek:
 * kabuk dili (`src/sk/kabuk/dil`) A-10'undur; uyanışın satırları orada doğsaydı
 * iki oturum aynı dosyada çakışırdı (iOS'ta aynı gerekçe, not §9).
 * Dil seçimi kabuğunkiyle aynı (`skDil()` → i18next). Seçili dilde yoksa EN
 * okunur; EN↔TR anahtar eşitliği test edilir (sessiz boşluk doğmaz). Ekranın
 * istediği her anahtarın EN'de olduğunu da test sayar.
 */
import { skDil } from '../kabuk/dil';
import en from './dil/en.json';
import tr from './dil/tr.json';
import { bicimle } from './cekirdek/bicim';

const TABLO: Record<string, Record<string, string>> = { en, tr };

export const ut = (anahtar: string): string => TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar] ?? anahtar;

/** `%@` biçimli metin (iOS `String(format:)`). */
export const utf = (anahtar: string, ...degerler: string[]): string => bicimle(ut(anahtar), ...degerler);

export const UYANIS_ANAHTARLARI = Object.keys(en);
