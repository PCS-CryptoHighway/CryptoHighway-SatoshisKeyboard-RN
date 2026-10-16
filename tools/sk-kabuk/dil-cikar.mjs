#!/usr/bin/env node
/**
 * SK kabuk DİL tablosu — iOS `.strings`ten düz JSON'a (A-10, 2026-09-28).
 *
 * `sk.*` anahtarları NOKTALI ve iç içe DEĞİL: `sk.cip.signal` bir yaprak,
 * `sk.cip.signal.board` de bir yapraktır. i18next'in `keySeparator: '.'`
 * kataloğu (`src/localization/locales/*.json`) bunu taşıyamaz — `signal` hem
 * dize hem nesne olamaz. Bu yüzden SK kabuğunun dili DÜZ bir tabloda
 * (`src/sk/kabuk/dil/{en,tr}.json`) yaşar ve `skT()` oradan okur.
 *
 * Kaynak bugün iOS'un `Localizable.strings`idir (SALT OKUNUR). Kalıcı ev
 * Server'dır (ANDROID-MIMARI-NOTU §3.2, S-A2 `src/content/sk/i18n/`); o gün
 * bu betiğin kaynağı değişir, tablo biçimi değişmez.
 *
 * Kullanım: node tools/sk-kabuk/dil-cikar.mjs [--ios <yol>] [--dogrula]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ustuneUygula } from '../dil-ustune.mjs';
import cogulMetin from '../jest/cogulMetin.js';
import { iosKoku } from '../iosKok.mjs';

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = iosKoku(args);
const DOGRULA = args.includes('--dogrula');

/** Kabuğun okuduğu önekler — bütün `sk.*` değil, yalnız kabuk + ⓘ + kart. */
const ONEKLER = ['sk.bar.', 'sk.sekme.', 'sk.pil.', 'sk.cip.', 'sk.cekmece.', 'sk.bolum.',
  'sk.rail.', 'sk.bilgi.', 'sk.birim.', 'sk.kabuk.', 'sk.pending.', 'sk.iz.baslik',
  // Boş kökün tek satır durumu (iOS `SKM3KokDurumu`, M3 · I4-K)
  'sk.m3.durum.'];

const oku = dil => {
  const yol = resolve(IOS, `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`);
  if (!existsSync(yol)) {
    console.error(`⚪ ölçülemedi: ${yol} yok`);
    process.exit(2);
  }
  const tablo = {};
  for (const m of readFileSync(yol, 'utf8').matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (ONEKLER.some(o => m[1].startsWith(o))) {
      tablo[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
    }
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı) — taşınan anahtar "yok" sayılmaz.
  const sozluk = cogulMetin.cogulYolu(yol);
  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(existsSync(sozluk) ? readFileSync(sozluk) : ''))) {
    if (ONEKLER.some(o => k.startsWith(o))) tablo[k] = v;
  }
  return Object.fromEntries(Object.entries(tablo).sort(([a], [b]) => a.localeCompare(b)));
};

let fark = 0;
const tablolar = { en: oku('en'), tr: oku('tr') };
// iOS'tan önce uygulanan KARAR 65 satırları (tools/dil-ustune.mjs) — kendiliğinden kapanır.
for (const ileti of ustuneUygula('kabuk', tablolar)) {
  console.error(ileti);
  fark++;
}
for (const dil of ['en', 'tr']) {
  const hedef = resolve(KOK, `src/sk/kabuk/dil/${dil}.json`);
  const cikti = JSON.stringify(tablolar[dil], null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 ${dil}.json iOS ile uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef} (${Object.keys(JSON.parse(cikti)).length} anahtar)`);
  }
}
if (DOGRULA) {
  if (fark) process.exit(1);
  console.log('🟢 dil tablosu iOS ile birebir');
}
