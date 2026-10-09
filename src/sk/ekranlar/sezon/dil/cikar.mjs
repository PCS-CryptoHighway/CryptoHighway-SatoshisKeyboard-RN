#!/usr/bin/env node
/**
 * SEZON dil tablosu — iOS `Localizable.strings`ten düz JSON'a (A-19, 2026-10-01).
 *
 * A-10'un `tools/sk-kabuk/dil-cikar.mjs` deseni (ANDROID-PARITE §2 "Metin"):
 * iOS'u SALT OKUR, dilimin KENDİ klasörüne yazar (`dil/{en,tr}.json`), ortak
 * kataloğa (`src/localization/locales`) dokunmaz. Fark: kaynak çalışma ağacı
 * değil `origin/sk` dalıdır (`git show`) — iOS klasöründe hangi dal açık olursa
 * olsun tablo aynı kaynaktan çıkar.
 *
 * Anahtar kümesi = Highway Pass · Live Events · VIP ekranlarının (iOS
 * `HighwayPassView` · `LiveEventCalendarView` · `LiveEventDetailView` ·
 * `VIPStatusView` + VM'leri) okuduğu aileler + tek tek anahtarlar.
 *
 * Kullanım (RN kökünden):
 *   node src/sk/ekranlar/sezon/dil/cikar.mjs [--ios <IOS klasörü>] [--ref origin/sk] [--dogrula]
 * Çıkış: 0 yazıldı/birebir · 1 ayrıştı · 2 ⚪ kaynak yok (ölçülemedi).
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
const deger = (ad, varsayilan) => (args.includes(ad) ? args[args.indexOf(ad) + 1] : varsayilan);
// Kök + ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162); bayraklar önce gelir.
const KARDES = kardesRef.kardesKaynak('IOS');
const IOS = resolve(deger('--ios', KARDES.kok));
const REF = deger('--ref', KARDES.ref);
const DOGRULA = args.includes('--dogrula');

/** Ekranların okuduğu aileler. */
export const ONEKLER = ['pass.', 'highway.', 'season.guest.', 'event.', 'events.', 'vip.'];
/** Aile dışından tek tek okunanlar. */
export const TEKLER = [
  'page.highwayPass',
  'page.liveEvents',
  'page.event',
  'page.vip',
  'offer.fault.storeNotReady',
  'offer.fault.productUnavailable',
  'a11y.noun.lifetimeVipPoints',
  'a11y.count.has',
  'a11y.count.zero',
  'a11y.rank.has',
  'a11y.rank.zero',
];

const stringsYolu = dil => `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`;
/** Tablonun `.stringsdict`i (yoksa boş). */
const sozluk = dil => {
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${REF}:${cogulMetin.cogulYolu(stringsYolu(dil))}`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return '';
  }
};
const strings = dil => {
  const yol = stringsYolu(dil);
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    console.error(`⚪ ölçülemedi: ${IOS} › ${REF}:${yol} okunamadı`);
    process.exit(2);
  }
};

const oku = dil => {
  const tablo = {};
  for (const m of strings(dil).matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (ONEKLER.some(o => m[1].startsWith(o)) || TEKLER.includes(m[1])) {
      tablo[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
    }
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı, `tools/jest/cogulMetin.js`) — taşınan anahtar "yok" sayılmaz.
  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(sozluk(dil)))) {
    if (ONEKLER.some(o => k.startsWith(o)) || TEKLER.includes(k)) tablo[k] = v;
  }
  return Object.fromEntries(Object.entries(tablo).sort(([a], [b]) => a.localeCompare(b)));
};

let fark = 0;
const tablolar = { en: oku('en'), tr: oku('tr') };
// iOS'tan önce uygulanan KARAR 62 satırları (tools/dil-ustune.mjs) — kendiliğinden kapanır.
for (const ileti of ustuneUygula('sezon', tablolar)) {
  console.error(ileti);
  fark++;
}
for (const dil of ['en', 'tr']) {
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(tablolar[dil], null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 sezon ${dil}.json iOS ${REF} ile uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef} (${Object.keys(JSON.parse(cikti)).length} anahtar)`);
  }
}
if (fark) process.exit(1);
if (DOGRULA) {
  console.log(`🟢 sezon dil tablosu iOS ${REF} ile birebir`);
}
