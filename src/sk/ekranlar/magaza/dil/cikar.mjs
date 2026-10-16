#!/usr/bin/env node
/**
 * MAĞAZA DİL tablosu — iOS `Localizable.strings`ten düz JSON'a (A-16, 2026-10-01).
 *
 * A-10'un `tools/sk-kabuk/dil-cikar.mjs` deseni, tek farkla: anahtar listesi
 * elle yazılmaz, mağaza KODUNDAN okunur. Bu klasördeki her `mT('…')` /
 * `mTf('…')` çağrısının anahtarı tabloya girer; başka hiçbir anahtar girmez.
 * Böylece iki kural tek yerde tutulur:
 *   · ekranın bastığı her metin iOS'ta VAR (yoksa betik 🔴 — uydurma metin yok),
 *   · tabloda ölü anahtar YOK (kod bırakınca tablo da bırakır).
 *
 * Kaynak iOS'tur (SALT OKUNUR; `git archive` ile çıkarılmış bir kopya da
 * verilebilir). Kalıcı ev Server i18n'i (S-A2); o gün kaynak değişir, biçim
 * değişmez.
 *
 * Kullanım: node src/sk/ekranlar/magaza/dil/cikar.mjs [--ios <iOS kökü>] [--dogrula]   (yoksa `SK_IOS_KOK`)
 *   çıkış: 0 🟢 · 1 🔴 (fark ya da iOS'ta olmayan anahtar) · 2 ⚪ ölçülemedi
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const MAGAZA = resolve(BURASI, '..');
const args = process.argv.slice(2);
const iosIx = args.indexOf('--ios');
// Kök (RN 357, öteki üreteçlerle aynı sıra): `--ios <yol>` → `SK_IOS_KOK` → açık hata. Sessiz `../IOS`
// varsayılanı YOK: RN 350'de eski kardeş klasör tabloya eski sözleri geri yazdı (nöbet `uretec_ios_kok`).
const iosKaynak = iosIx >= 0 ? args[iosIx + 1] : process.env.SK_IOS_KOK;
if (!iosKaynak || iosKaynak.startsWith('--')) {
  console.error('⚪ ölçülemedi: iOS kökü verilmedi — `--ios <yol>` ya da `SK_IOS_KOK` ver (sessiz ../IOS varsayılanı yok)');
  process.exit(2);
}
const IOS = resolve(iosKaynak);
const DOGRULA = args.includes('--dogrula');

const kaynaklar = dir =>
  readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'dil' ? [] : kaynaklar(p);
    return /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });

/**
 * Koddaki anahtarlar: (1) `mT('a')` / `mTf('a', …)` çağrıları, (2) iOS ad
 * alanlarından birinde başlayan HER tek tırnaklı literal — tablo hâlindeki
 * anahtarlar (`KADEMELER.metin`, düşme oranları) çağrı yerinde değişkendir,
 * literal olarak tanımlandıkları yerde yakalanır. Şablon dizesiyle anahtar
 * KURULMAZ (üretici göremez → test kırmızı).
 */
const AD_ALANI = /'((?:purchase|subs|offer|guide|currency|founder|page|common|sk)\.[A-Za-z0-9_.]+)'/g;
export const koddakiAnahtarlar = () => {
  const set = new Set();
  for (const f of kaynaklar(MAGAZA)) {
    const kod = readFileSync(f, 'utf8');
    for (const m of kod.matchAll(/\bmTf?\(\s*'([^']+)'/g)) set.add(m[1]);
    for (const m of kod.matchAll(AD_ALANI)) set.add(m[1]);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
};

const stringsOku = dil => {
  const yol = resolve(IOS, `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`);
  if (!existsSync(yol)) {
    console.error(`⚪ ölçülemedi: ${yol} yok`);
    process.exit(2);
  }
  const tablo = {};
  for (const m of readFileSync(yol, 'utf8').matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    tablo[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı, `tools/jest/cogulMetin.js`) — taşınan anahtar "yok" sayılmaz.
  const sozluk = cogulMetin.cogulYolu(yol);
  return { ...tablo, ...cogulMetin.cogulMetinleri(existsSync(sozluk) ? readFileSync(sozluk) : '') };
};

const anahtarlar = koddakiAnahtarlar();
let fark = 0;
const tablolar = {};
for (const dil of ['en', 'tr']) {
  const ios = stringsOku(dil);
  const yok = anahtarlar.filter(k => !(k in ios));
  if (yok.length) {
    console.error(`🔴 ${dil}: iOS'ta olmayan ${yok.length} anahtar: ${yok.join(', ')}`);
    fark++;
  }
  tablolar[dil] = Object.fromEntries(anahtarlar.filter(k => k in ios).map(k => [k, ios[k]]));
}
// iOS'tan önce uygulanan KARAR 62 satırları (tools/dil-ustune.mjs) — kendiliğinden kapanır.
for (const ileti of ustuneUygula('magaza', tablolar)) {
  console.error(ileti);
  fark++;
}
for (const dil of ['en', 'tr']) {
  const tablo = tablolar[dil];
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(tablo, null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 ${dil}.json iOS (ya da kod) ile uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef} (${Object.keys(tablo).length} anahtar)`);
  }
}
if (fark) process.exit(1);
if (DOGRULA) console.log(`🟢 mağaza dil tablosu iOS ile birebir (${anahtarlar.length} anahtar)`);
