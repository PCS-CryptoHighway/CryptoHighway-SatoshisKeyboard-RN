/**
 * Çoğul girişin düz metni — iOS `.stringsdict` → { anahtar: metin } (RN Blok 164a ← iOS Blok 156).
 *
 * iOS 156 sayı + çoğul ad taşıyan şablonları `<tablo>.strings`ten `<tablo>.stringsdict`e taşıdı.
 * iOS tablosunu okuyan RN araçları o anahtarları "tabloda yok" sanıyordu. Bu yardımcı her girişin
 * biçim anahtarını (`%2$#@c@`) değişkenin `other` biçimiyle açar; sonuç `.strings` satırının
 * yerini tutar (iOS `tools/ortak/cogul_metin.py` ve uygulamadaki `AppLocale.duzSablon` ile aynı
 * metin). Python eşi `tools/nobet/ortak.py › cogul_metinleri`; JS = Python = iOS kilidi
 * `tools/jest/__tests__/cogulMetin.test.ts`, okuyucu nöbeti `tools/nobet/cogul_okuyucu.py`.
 *
 * Kullanım: `Object.assign(tablo, cogulMetinleri(oku(cogulYolu(stringsYolu)), { haric }))`
 *   · metin boş/yok (tablonun `.stringsdict`i yok) → {}
 *   · `haric` — okuyucunun kendisi `anahtar#one/#other` diye düzlediği anahtarlar (düz kopyası girmez)
 *   · `kategori` — açılan varyant; varsayılan `other` (düz `.strings` satırının yerini tutan). `one`
 *     verilirse aynı kuralla `one` biçimi açılır (RN Blok 179: üreteçlerin `anahtar#one` satırı;
 *     varyant yoksa `other`a düşer — iOS'un CLDR davranışı)
 */

const { Buffer } = require('buffer');

const JETON = /%(\p{Nd}+\$)?#@([\p{L}\p{N}_]+)@/gu;
const INDISSIZ = /%%|%(?!\p{Nd}+\$)/gu;

/** `<tablo>.strings` → `<tablo>.stringsdict` (aynı klasör, aynı ad). */
const cogulYolu = yol => String(yol).replace(/\.strings$/, '.stringsdict');

const VARLIK = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
const coz = x =>
  x.replace(/&(#x[0-9a-fA-F]+|#\d+|lt|gt|amp|quot|apos);/g, (_, v) =>
    v[0] === '#' ? String.fromCodePoint(v[1] === 'x' ? parseInt(v.slice(2), 16) : parseInt(v.slice(1), 10)) : VARLIK[v],
  );

/** Asgari XML plist okuyucu (stringsdict'in kullandığı: dict · key · string · integer · true/false · array). */
const plistCoz = ham => {
  const metin = ham.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
  const jetonlar = [...metin.matchAll(/<(\/?)(dict|key|string|integer|real|array|true|false|date|data)(\/?)>/g)];
  let i = 0;
  const ic = j => coz(metin.slice(j.index + j[0].length, jetonlar[i].index));
  const deger = () => {
    const j = jetonlar[i++];
    if (!j || j[1]) throw new Error('plist: beklenmeyen kapanış');
    const [, , tur, bos] = j;
    if (tur === 'true' || tur === 'false') return tur === 'true';
    if (bos) return tur === 'dict' ? {} : tur === 'array' ? [] : '';
    if (tur === 'dict') {
      const d = {};
      while (jetonlar[i] && !(jetonlar[i][1] && jetonlar[i][2] === 'dict')) {
        const k = jetonlar[i++];
        if (k[2] !== 'key' || k[1]) throw new Error(`plist: anahtar yok (${k[0]})`);
        const ad = ic(k);
        i++; // </key>
        d[ad] = deger();
      }
      i++; // </dict>
      return d;
    }
    if (tur === 'array') {
      const a = [];
      while (jetonlar[i] && !(jetonlar[i][1] && jetonlar[i][2] === 'array')) a.push(deger());
      i++; // </array>
      return a;
    }
    const v = ic(j);
    i++; // kapanış
    return tur === 'integer' ? parseInt(v, 10) : tur === 'real' ? parseFloat(v) : v;
  };
  while (jetonlar[i] && jetonlar[i][2] !== 'dict') i++;
  return jetonlar[i] ? deger() : {};
};

/** Jetonu `other` biçimiyle açar; indis taşıyan jetonda varyanttaki indissiz belirteç jetonun argümanıdır. */
const ac = (jeton, indis, ad, giris, kategori = 'other') => {
  const degisken = giris[ad];
  const varyant = degisken && typeof degisken === 'object' ? degisken[kategori] : undefined;
  const diger = typeof varyant === 'string' ? varyant : degisken && typeof degisken === 'object' ? degisken.other : undefined;
  if (typeof diger !== 'string') return jeton;
  if (!indis) return diger;
  return diger.replace(INDISSIZ, x => (x === '%%' ? x : `%${indis}`));
};

/**
 * @param {string | Buffer | null | undefined} metin `.stringsdict` içeriği (yoksa boş)
 * @param {{ haric?: Iterable<string>, kategori?: 'one' | 'other' }} [secenek]
 * @returns {Record<string, string>}
 */
function cogulMetinleri(metin, { haric = [], kategori = 'other' } = {}) {
  const ham = metin == null ? '' : Buffer.isBuffer(metin) ? metin.toString('utf8') : String(metin);
  if (!ham.trim()) return {};
  const disari = new Set(haric);
  const sozluk = plistCoz(ham);
  const metinler = {};
  for (const [anahtar, giris] of Object.entries(sozluk)) {
    if (!giris || typeof giris !== 'object' || Array.isArray(giris) || disari.has(anahtar)) continue;
    const bicim = typeof giris.NSStringLocalizedFormatKey === 'string' ? giris.NSStringLocalizedFormatKey : '';
    metinler[anahtar] = bicim.replace(JETON, (j, indis, ad) => ac(j, indis, ad, giris, kategori));
  }
  return metinler;
}

module.exports = { cogulMetinleri, cogulYolu };
