#!/usr/bin/env node
/**
 * LFA OYUN EKRANI dil tablosu — iOS `LFAPlayView.swift` + `Localizable`tan düz JSON'a (X114-D4-2).
 *
 * Desen salon/sefer üreteçleri (`git show <ref>:…`, iOS çalışma ağacı okunmaz, iOS'a yazılmaz).
 * Anahtar listesi ELLE YAZILMAZ — iOS ekran dosyasından (+ `EK_KAYNAKLAR`) ÇIKARILIR:
 *   · `"etiket.*"` / `"lfa.*"` dize literalleri (`AppLocale.t`, `AppLocale.plural`, `actionSubLabel`)
 *     EN tablosunda (strings ya da stringsdict) varsa → anahtar. Tabloda olmayan literal (ör.
 *     `.coachmarkAnchor("lfa.game")` — çapa kimliği, metin değil) `CAPA` listesinde AÇIKÇA ayrılır;
 *     bilinmeyen eksik 🔴 (sessiz İngilizce düşüş doğmaz).
 *   · `Text("…")` cümle-anahtarı (SwiftUI `LocalizedStringKey`) EN tablosundaysa → anahtar
 *     (iOS `Text("SCORE")` TR'de «PUAN» basar; rehber üretecinin aynı kuralı).
 * Koç / sensei havuzu ve kademe adları iOS'ta kasıtlı EN sabit (KARAR 69) — tabloya girmez.
 *
 * Çoğul (`.stringsdict`): düz anahtar = `other` açılımı + `anahtar#one` · `anahtar#other`
 * (`dil.ts › oyunCogul` kategoriyi sayıdan seçer; sefer/ilerleme deseni, RN Blok 179).
 *
 * Kullanım: node src/sk/lfa/oyun/dil/uret.mjs [--ios <dizin>] [--ref <git-ref>] [--dogrula]
 * Çıkış: 0 🟢 · 1 🔴 fark/eksik · 2 ⚪ ölçülemedi (iOS deposu/ref yok)
 */
import kardesRef from '../../../../../tools/jest/kardesRef.js';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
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

export const EKRAN = 'CryptoHighway/View/Main/Game/LFAPlayView.swift';
/**
 * Ekranın doğrudan okuduğu öteki iOS kaynakları: Blok 563 D4-6 Dōjō ritüelinin mantrası (`MantraVault.baseMantra`) ·
 * Blok 568 Omegatsu sonuç ekranı (`LFAOmegatsuResultHost`, `omegatsu.result.*` · `lfa.omegatsu.*` · `lfa.run.notRanked*` ·
 * `lfa.chainNumber` · `streak.first.keepAlive`) · Blok 569 eşya düşüşü kartı (`ItemDropPopup`, `drop.owned.bridge` ·
 * `celebrate.drop.earned`).
 */
export const EK_KAYNAKLAR = [
  'CryptoHighway/Utils/MantraVault.swift',
  'CryptoHighway/Components/LFAGame/LFAOmegatsuResultHost.swift',
  'CryptoHighway/Components/Animations/ItemDropPopup.swift',
];
/**
 * Ara değerli anahtar (`"lfa.run.notRanked.\\(sebep)"`): sonek kümesi iOS'un kendi `sebep == "PACE" || sebep == "CADENCE"`
 * kapısından okunur (ELLE yazılmaz; kapı değişirse 🔴).
 */
export const ACILIM = { 'lfa.run.notRanked.': /sebep == "(\w+)" \|\| sebep == "(\w+)"/ };
/** Tabloda olmayan, bilerek metin sayılmayan literaller (çapa kimliği). */
export const CAPA = new Set(['lfa.game']);

const iosOku = (yol, zorunlu = true) => {
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch {
    if (!zorunlu) return '';
    console.error(`⚪ ölçülemedi: ${IOS} @ ${REF} → ${yol} okunamadı`);
    process.exit(2);
  }
};

const cozumle = metin => {
  const tablo = {};
  for (const m of metin.matchAll(/^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    tablo[m[1].replace(/\\"/g, '"')] = m[2].replace(/\\(["\\n])/g, (_, c) => (c === 'n' ? '\n' : c));
  }
  return tablo;
};

const kaynaklar = dil => {
  const yol = `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`;
  return { duz: cozumle(iosOku(yol)), sozluk: iosOku(cogulMetin.cogulYolu(yol), false) };
};

/** Swift yorumlarını söker (satır yorumu; dize içinde `//` yoksa güvenli — ekran dosyasında ölçüldü). */
const yorumsuz = metin => metin.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([^:"])\/\/[^"\n]*$/gm, '$1');

export const ekranAnahtarlari = (swift, enDuz, enCogul) => {
  const kod = yorumsuz(swift);
  const var_ = k => k in enDuz || k in enCogul;
  const anahtarlar = new Set();
  const eksik = [];
  // `"lfa.run.notRanked.\(sebep)"` gibi ara değerli literal: kök + `ACILIM` sonekleri.
  for (const m of kod.matchAll(/"((?:etiket|lfa|omegatsu|streak\.first|drop\.owned|celebrate\.drop)\.[\w.]+)(\\\(\w+\))?"/g)) {
    if (CAPA.has(m[1])) continue;
    const adaylar = m[2] ? (m[1] in ACILIM ? (kod.match(ACILIM[m[1]])?.slice(1) ?? []).map(son => m[1] + son) : []) : [m[1]];
    if (adaylar.length === 0) eksik.push(m[1]);
    for (const k of adaylar) {
      if (var_(k)) anahtarlar.add(k);
      else eksik.push(k);
    }
  }
  for (const m of kod.matchAll(/\bText\(\s*"((?:[^"\\]|\\.)+)"\s*\)/g)) {
    if (!m[1].includes('\\(') && var_(m[1])) anahtarlar.add(m[1]);
  }
  return { anahtarlar: [...anahtarlar].sort(), eksik: [...new Set(eksik)].sort() };
};

const en = kaynaklar('en');
const tr = kaynaklar('tr');
const enCogul = cogulMetin.cogulMetinleri(en.sozluk);
const { anahtarlar, eksik } = ekranAnahtarlari([EKRAN, ...EK_KAYNAKLAR].map(y => iosOku(y)).join('\n'), en.duz, enCogul);

let fark = 0;
for (const k of eksik) {
  console.error(`🔴 ${k}: LFAPlayView'da geçiyor, iOS EN tablosunda yok (çapaysa CAPA'ya yaz)`);
  fark++;
}

const tablo = kaynak => {
  const cogul = cogulMetin.cogulMetinleri(kaynak.sozluk);
  const t = {};
  for (const k of anahtarlar) {
    const v = cogul[k] ?? kaynak.duz[k];
    if (v !== undefined) t[k] = v;
  }
  for (const kategori of ['one', 'other']) {
    const c = cogulMetin.cogulMetinleri(kaynak.sozluk, { kategori });
    for (const k of anahtarlar) if (k in c) t[`${k}#${kategori}`] = c[k];
  }
  return Object.fromEntries(Object.entries(t).sort(([a], [b]) => a.localeCompare(b)));
};

const sha = (() => {
  try {
    return execFileSync('git', ['-C', IOS, 'rev-parse', '--short=8', REF], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '?';
  }
})();

const tablolar = { en: tablo(en), tr: tablo(tr) };
for (const ileti of ustuneUygula('lfaOyun', tablolar)) {
  console.error(ileti);
  fark++;
}
for (const k of anahtarlar) {
  if (!(k in tablolar.tr)) {
    console.error(`🔴 ${k}: iOS TR tablosunda yok (yeni TR uydurulmaz — iOS'a TR Onay ile girer)`);
    fark++;
  }
}

for (const dil of ['en', 'tr']) {
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(tablolar[dil], null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 lfa/oyun/dil/${dil}.json iOS ${REF} (${sha}) ile uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef} (${anahtarlar.length} ekran anahtarı · ${Object.keys(tablolar[dil]).length} satır · iOS ${REF} @ ${sha})`);
  }
}
if (fark) process.exit(1);
if (DOGRULA) console.log(`🟢 lfa oyun dil tablosu iOS ${REF} (${sha}) ile birebir (${anahtarlar.length} anahtar)`);
