#!/usr/bin/env node
/**
 * Oyun salonu DİL tablosu — iOS `Localizable.strings`ten düz JSON'a (A-21).
 *
 * A-10 `tools/sk-kabuk/dil-cikar.mjs` deseni, iki farkla:
 *   · Anahtar listesi elle yazılmaz: salon kaynağında (`src/sk/ekranlar/salon/**`)
 *     geçen salon önekli her dize literali TOPLANIR. Kaynakta olup iOS'ta
 *     olmayan anahtar KIRMIZIDIR (çıkış 1) — sessiz İngilizce düşüş doğmaz.
 *   · iOS çalışma kopyası değil, sabit referans okunur: `git show <ref>:…`
 *     (varsayılan `origin/sk`). iOS ağacına hiçbir şey yazılmaz.
 *
 * Kalıcı ev Server'dır (S-A2 i18n evi); o gün kaynak değişir, tablo değişmez.
 *
 * Kullanım: node src/sk/ekranlar/salon/dil/uret.mjs [--ios <dizin>] [--ref <git-ref>] [--dogrula]
 * Çıkış: 0 yeşil · 1 fark/eksik · 2 ölçülemedi (iOS deposu/ref yok)
 */
import kardesRef from '../../../../../tools/jest/kardesRef.js';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const SALON = resolve(BURASI, '..');
const KOK = resolve(SALON, '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = (ad, varsayilan) => {
  const i = args.indexOf(ad);
  return i >= 0 ? args[i + 1] : varsayilan;
};
// Kök + ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162); bayraklar önce gelir.
const KARDES = kardesRef.kardesKaynak('IOS');
const IOS = resolve(arg('--ios', KARDES.kok));
const REF = arg('--ref', KARDES.ref);
const DOGRULA = args.includes('--dogrula');

/** Salonun iOS'tan aldığı anahtar aileleri (kabuğun `sk.*`i `skT` ile kabuktan okunur). */
// Blok 179 ← iOS 171: + `etiket.` (Fight Arena yargı + tören istatistiği `etiket.perfect/hit/whiff`).
export const ONEKLER = ['games.', 'gamesHub.', 'fight.', 'dojo.', 'identity.', 'showcase.', 'cosmetic.', 'common.', 'page.', 'clash.', 'rift.', 'etiket.'];

const tara = dizin =>
  readdirSync(dizin).flatMap(ad => {
    const p = join(dizin, ad);
    if (statSync(p).isDirectory()) return ad === 'dil' || ad === 'sozlesme' ? [] : tara(p);
    return /\.(ts|tsx)$/.test(ad) ? [p] : [];
  });

export const kaynakAnahtarlari = () => {
  const kume = new Set();
  for (const dosya of tara(SALON)) {
    const metin = readFileSync(dosya, 'utf8');
    for (const m of metin.matchAll(/['"`]([a-zA-Z][\w]*(?:\.[\w]+)+)['"`]/g)) {
      if (ONEKLER.some(o => m[1].startsWith(o))) kume.add(m[1]);
    }
  }
  return [...kume].sort();
};

const stringsYolu = dil => `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`;
const goster = goreli => {
  if (!existsSync(join(IOS, '.git'))) return null;
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${REF}:${goreli}`], { encoding: 'utf8', maxBuffer: 64 << 20 });
  } catch {
    return null;
  }
};
const stringsOku = dil => goster(stringsYolu(dil));

const ayristir = metin => {
  const t = {};
  for (const m of metin.matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    t[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
  }
  return t;
};

const anahtarlar = kaynakAnahtarlari();
let kirmizi = 0;
const tablolar = {};
for (const dil of ['en', 'tr']) {
  const ham = stringsOku(dil);
  if (ham === null) {
    console.error(`⚪ ölçülemedi: ${IOS} @ ${REF} (${dil}) okunamadı`);
    process.exit(2);
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı, `tools/jest/cogulMetin.js`) — taşınan anahtar "yok" sayılmaz.
  const ios = { ...ayristir(ham), ...cogulMetin.cogulMetinleri(goster(cogulMetin.cogulYolu(stringsYolu(dil)))) };
  const eksik = anahtarlar.filter(k => !(k in ios));
  if (eksik.length) {
    console.error(`🔴 ${dil}: kaynakta olup iOS'ta olmayan ${eksik.length} anahtar: ${eksik.join(', ')}`);
    kirmizi++;
  }
  tablolar[dil] = Object.fromEntries(anahtarlar.filter(k => k in ios).map(k => [k, ios[k]]));
}
// iOS'tan önce uygulanan KARAR 62 satırları (tools/dil-ustune.mjs) — kendiliğinden kapanır.
for (const ileti of ustuneUygula('salon', tablolar)) {
  console.error(ileti);
  kirmizi++;
}
for (const dil of ['en', 'tr']) {
  const tablo = tablolar[dil];
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(tablo, null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 ${dil}.json iOS @ ${REF} ile uyuşmuyor (yeniden üret: node ${fileURLToPath(import.meta.url)})`);
      kirmizi++;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef} (${Object.keys(tablo).length} anahtar)`);
  }
}
if (kirmizi) process.exit(1);
if (DOGRULA) console.log(`🟢 salon dili iOS @ ${REF} ile aynı (${anahtarlar.length} anahtar × 2 dil)`);
