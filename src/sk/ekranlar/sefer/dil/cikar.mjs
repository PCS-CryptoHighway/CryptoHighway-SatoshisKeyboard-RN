#!/usr/bin/env node
/**
 * SEFER + HUNT dil tablosu — iOS `.strings`ten düz JSON'a (A-22, 2026-10-01).
 *
 * iOS bu iki yüzeyi `Localizable`dan AYRI tablolarda taşır (`Sefer.strings` ·
 * `Hunt.strings`; gerekçe iOS `HuntMetin.swift`: kardeş hatların ortak
 * tabloda kapışması). Burada da ortak JSON'a yazılmaz: dilim kendi
 * `dil/{en,tr}.json`unu taşır (ANDROID-PARITE §2 "Metin"). Desen A-10'un
 * `tools/sk-kabuk/dil-cikar.mjs`i; fark: kaynak iOS'un ÇALIŞMA AĞACI değil,
 * `origin/sk` ref'i (`git show`) — başka bir oturumun yarım dalı okunmaz.
 *
 * iOS SALT OKUNUR. Kalıcı ev Server (S-A2); o gün bu betiğin kaynağı değişir,
 * tablo biçimi değişmez.
 *
 * Kullanım: node src/sk/ekranlar/sefer/dil/cikar.mjs [--ios-repo <yol>] [--ref <ref>] [--dogrula]
 *   çıkış: 0 🟢 · 1 🔴 tablo iOS'tan farklı · 2 ⚪ iOS okunamadı
 */
import kardesRef from '../../../../../tools/jest/kardesRef.js';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const KOK = resolve(BURASI, '..', '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = (ad, varsayilan) => {
  const i = args.indexOf(ad);
  return i >= 0 ? args[i + 1] : varsayilan;
};
// Kök + ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162); bayraklar önce gelir.
const KARDES = kardesRef.kardesKaynak('IOS');
const IOS = resolve(arg('--ios-repo', KARDES.kok));
const REF = arg('--ref', KARDES.ref);
const DOGRULA = args.includes('--dogrula');

/** iOS tabloları — yüzey başına bir tablo, iki dil. */
const TABLOLAR = ['Sefer', 'Hunt'];

const iosOku = yol => {
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    console.error(`⚪ ölçülemedi: ${IOS} @ ${REF} → ${yol} okunamadı`);
    process.exit(2);
  }
};
/** Tablonun `.stringsdict`i (yoksa boş: her tablonun çoğulu yok). */
const iosSozluk = yol => {
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
};

/** `"a" = "b";` satırları; önünde `/* [K] *\/` gibi tek satırlık yorum olabilir. */
const cozumle = metin => {
  const tablo = {};
  const re = /^(?:\/\*.*?\*\/\s*)?"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm;
  for (const m of metin.matchAll(re)) {
    tablo[m[1]] = m[2].replace(/\\(["\\n])/g, (_, c) => (c === 'n' ? '\n' : c));
  }
  return tablo;
};

const dilTablosu = dil => {
  const birlesik = {};
  for (const t of TABLOLAR) {
    const yol = `CryptoHighway/Localization/${dil}.lproj/${t}.strings`;
    Object.assign(birlesik, cozumle(iosOku(yol)));
    // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı, `tools/jest/cogulMetin.js`) — taşınan anahtar "yok" sayılmaz.
    const sozluk = iosSozluk(cogulMetin.cogulYolu(yol));
    Object.assign(birlesik, cogulMetin.cogulMetinleri(sozluk));
    // RN Blok 179 ← iOS 178: her çoğul `anahtar#one` · `anahtar#other` (iOS varyantı; `dil.ts › cogulTf`
    // kategoriyi sayıdan seçer). Düz anahtar (`other`) yukarıda kalır: Server sözleşmesi + EN yedeği.
    for (const kategori of ['one', 'other']) {
      for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(sozluk, { kategori }))) birlesik[`${k}#${kategori}`] = v;
    }
  }
  return Object.fromEntries(Object.entries(birlesik).sort(([a], [b]) => a.localeCompare(b)));
};

const sha = (() => {
  try {
    return execFileSync('git', ['-C', IOS, 'rev-parse', '--short=8', REF], { encoding: 'utf8' }).trim();
  } catch {
    return '?';
  }
})();

let fark = 0;
const tablolar = { en: dilTablosu('en'), tr: dilTablosu('tr') };
// iOS'tan önce uygulanan KARAR 64 satırları (tools/dil-ustune.mjs) — kendiliğinden kapanır.
for (const ileti of ustuneUygula('sefer', tablolar)) {
  console.error(ileti);
  fark++;
}
for (const dil of ['en', 'tr']) {
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(tablolar[dil], null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 sefer/dil/${dil}.json iOS ${REF} (${sha}) ile uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef} (${Object.keys(JSON.parse(cikti)).length} anahtar · iOS ${REF} @ ${sha})`);
  }
}
if (DOGRULA) {
  if (fark) process.exit(1);
  console.log(`🟢 sefer/hunt dil tablosu iOS ${REF} (${sha}) ile birebir`);
}
