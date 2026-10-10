#!/usr/bin/env node
/**
 * DEFTERLER DİLİ — iOS `.strings` tabloları → `dil/{en,tr}.json` (A-17, 2026-10-01).
 *
 * iOS altı defter ekranının cümlesini `Localizable`a DEĞİL kendi tablolarına
 * yazar (`ProvingMetin` · `DayLedgerMetin` · `RecordHallMetin` · `LockerMetin` ·
 * `KanitMetin` · `SicilMetin`; gerekçe iOS'ta: paralel yazımda anahtar kaybı).
 * Android aynı cümleyi aynı anahtarla basar; ikinci bir çeviri DOĞMAZ.
 *
 * Kaynak iOS deposudur ve SALT OKUNUR: `git -C <IOS> show <ref>:<yol>` (çalışma
 * ağacına bakılmaz; hangi dalın açık olduğu sonucu değiştirmez). Varsayılan
 * `../IOS` · `origin/sk`. `--ios-dir <kök>` düz bir ağaçtan okur (git'siz).
 *
 * Kullanım:  node src/sk/ekranlar/defterler/sozlesme/dil-cikar.mjs
 *              [--ios <IOS deposu>] [--ref <git ref>] [--ios-dir <düz ağaç>] [--dogrula]
 *   --dogrula: yazmaz; üretilen tablo mevcut JSON'la birebir mi → 0 🟢 · 1 🔴.
 * Kaynak yoksa çıkış 2 (⚪ ölçülemedi): uydurma tablo yazılmaz.
 */
import kardesRef from '../../../../../tools/jest/kardesRef.js';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const DEFTERLER = resolve(BURASI, '..');
const RN_KOK = resolve(DEFTERLER, '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = ad => {
  const i = args.indexOf(ad);
  return i >= 0 ? args[i + 1] : undefined;
};
// Kök + ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162); bayraklar önce gelir.
const KARDES = kardesRef.kardesKaynak('IOS');
const IOS = resolve(arg('--ios') ?? KARDES.kok);
const REF = arg('--ref') ?? KARDES.ref;
const IOS_DIR = arg('--ios-dir');
const DOGRULA = args.includes('--dogrula');

/**
 * Altı ekranın tablosu (iOS `*Metin.tablo`) + Gün Defteri'nin içine gömülü
 * WHAT REMAINS şeridinin tablosu (`WhatRemainsMetin`). Sıra = çıktı sırası.
 */
export const TABLOLAR = ['Proving', 'DayLedger', 'RecordHall', 'Locker', 'Kanit', 'Sicil', 'WhatRemains'];

/** Ana tablodan (`Localizable.strings`) adıyla alınan anahtarlar — tek kaynak `localizable-anahtarlari.json`. */
export const LOCALIZABLE_ANAHTARLARI = JSON.parse(
  readFileSync(resolve(BURASI, 'localizable-anahtarlari.json'), 'utf8'),
).anahtarlar;
const DILLER = ['en', 'tr'];
const yolu = (dil, tablo) => `CryptoHighway/Localization/${dil}.lproj/${tablo}.strings`;

const olculemedi = mesaj => {
  console.error(`⚪ ölçülemedi: ${mesaj}`);
  process.exit(2);
};
const kirmizi = mesaj => {
  console.error(`🔴 ${mesaj}`);
  process.exit(1);
};

const kaynakOku = yol => {
  if (IOS_DIR) {
    const tam = resolve(IOS_DIR, yol);
    if (!existsSync(tam)) olculemedi(`${tam} yok`);
    return readFileSync(tam, 'utf8');
  }
  if (!existsSync(resolve(IOS, '.git'))) olculemedi(`${IOS} bir git deposu değil`);
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch {
    return olculemedi(`${REF}:${yol} okunamadı`);
  }
};

/**
 * Tablonun `.stringsdict`i (iOS 156: çoğul şablonlar oraya taşındı) — `other` açılımıyla düz metin
 * (`tools/jest/cogulMetin.js`); tablonun çoğulu yoksa boş. Taşınan anahtar "yok" sayılmaz.
 */
const cogulOku = stringsYolu => {
  const yol = cogulMetin.cogulYolu(stringsYolu);
  if (IOS_DIR) {
    const tam = resolve(IOS_DIR, yol);
    return cogulMetin.cogulMetinleri(existsSync(tam) ? readFileSync(tam) : '');
  }
  try {
    return cogulMetin.cogulMetinleri(execFileSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], { stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch {
    return {};
  }
};

const kaynakSha = () => {
  if (IOS_DIR) return null;
  return execFileSync('git', ['-C', IOS, 'rev-parse', REF], { encoding: 'utf8' }).trim();
};

/**
 * `.strings` ayrıştırıcı — yalnız `"anahtar" = "değer";` satırları.
 * Kaçışlar: `\"` · `\\` · `\n` · `\t` · `\U` (yok sayılmaz: görülürse 🔴).
 */
export const stringsAyristir = (metin, ad = '?') => {
  const temiz = metin.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const tablo = {};
  const re = /"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;/g;
  const coz = s =>
    s.replace(/\\(.)/g, (_, c) => {
      if (c === 'n') return '\n';
      if (c === 't') return '\t';
      if (c === '"' || c === '\\') return c;
      return kirmizi(`${ad}: tanınmayan kaçış \\${c}`);
    });
  let m;
  let sayi = 0;
  while ((m = re.exec(temiz))) {
    const k = coz(m[1]);
    if (k in tablo) kirmizi(`${ad}: "${k}" iki kez`);
    tablo[k] = coz(m[2]);
    sayi++;
  }
  // Ayrıştırılamayan kalıntı (yarım satır) sessizce atılmaz.
  const kalan = temiz.replace(re, '').trim();
  if (kalan.length) kirmizi(`${ad}: ayrıştırılamayan metin: ${kalan.slice(0, 80)}`);
  return { tablo, sayi };
};

const uret = () => {
  const cikti = {};
  const sayim = {};
  for (const dil of DILLER) {
    cikti[dil] = {};
    for (const t of TABLOLAR) {
      const { tablo, sayi } = stringsAyristir(kaynakOku(yolu(dil, t)), `${dil}/${t}`);
      sayim[`${dil}/${t}`] = sayi;
      for (const [k, v] of Object.entries({ ...tablo, ...cogulOku(yolu(dil, t)) })) {
        // İki tablo aynı anahtarı taşıyabilir (`reckoning.line.*`); değer
        // AYNIYSA tek yazılır, farklıysa hangi cümlenin basılacağı belirsizdir.
        if (k in cikti[dil] && cikti[dil][k] !== v) kirmizi(`${dil}: "${k}" iki tabloda farklı değerle`);
        cikti[dil][k] = v;
      }
    }
  }
  for (const dil of DILLER) {
    const ana = kaynakOku(yolu(dil, 'Localizable'));
    const anaCogul = cogulOku(yolu(dil, 'Localizable'));
    for (const k of LOCALIZABLE_ANAHTARLARI) {
      const kac = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const m = new RegExp(`^\\s*"${kac}"\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"\\s*;`, 'm').exec(ana);
      if (!m && !(k in anaCogul)) kirmizi(`${dil}/Localizable: "${k}" yok`);
      const { tablo } = m ? stringsAyristir(`"${k}" = "${m[1]}";`, `${dil}/Localizable`) : { tablo: anaCogul };
      if (k in cikti[dil] && cikti[dil][k] !== tablo[k]) kirmizi(`${dil}: "${k}" iki tabloda farklı değerle`);
      cikti[dil][k] = tablo[k];
    }
    sayim[`${dil}/Localizable(seçili)`] = LOCALIZABLE_ANAHTARLARI.length;
  }
  // Dil paritesi: TR'de olmayan anahtar EN'e düşer, ama iOS'ta da öyle mi ölçülür.
  const enK = Object.keys(cikti.en);
  const trK = new Set(Object.keys(cikti.tr));
  const eksik = enK.filter(k => !trK.has(k));
  // iOS'tan önce uygulanan KARAR 64 satırları (tools/dil-ustune.mjs) — kendiliğinden kapanır.
  const ustune = ustuneUygula('defterler', cikti);
  return { cikti, sayim, eksik, ustune };
};

const siraliJson = o =>
  JSON.stringify(Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]])), null, 2) + '\n';

// Yalnız doğrudan koşulunca çalışır: modül olarak import edilince (ör.
// `stringsAyristir` için) tabloları YENİDEN YAZMAZ.
const dogrudan = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (dogrudan) ana();

function ana() {
const { cikti, sayim, eksik, ustune } = uret();
for (const ileti of ustune) console.error(ileti);
const hedef = dil => resolve(DEFTERLER, 'dil', `${dil}.json`);

if (DOGRULA) {
  let fark = ustune.length;
  for (const dil of DILLER) {
    const yeni = siraliJson(cikti[dil]);
    const eski = existsSync(hedef(dil)) ? readFileSync(hedef(dil), 'utf8') : '';
    if (yeni !== eski) {
      const a = JSON.parse(eski || '{}');
      const farklar = [...new Set([...Object.keys(a), ...Object.keys(cikti[dil])])].filter(
        k => a[k] !== cikti[dil][k],
      );
      console.error(`🔴 ${dil}: ${farklar.length} anahtar ayrıştı → ${farklar.slice(0, 8).join(', ')}`);
      fark++;
    }
  }
  if (fark) process.exit(1);
  console.log(`🟢 defterler dili: en ${Object.keys(cikti.en).length} · tr ${Object.keys(cikti.tr).length} anahtar iOS ile birebir`);
  process.exit(0);
}

for (const dil of DILLER) writeFileSync(hedef(dil), siraliJson(cikti[dil]));
writeFileSync(
  resolve(BURASI, 'kaynak.json'),
  JSON.stringify({ ios: IOS_DIR ? 'düz ağaç' : `${REF} @ ${kaynakSha()}`, tablolar: sayim, trEksik: eksik }, null, 2) + '\n',
);
console.log(`yazıldı: en ${Object.keys(cikti.en).length} · tr ${Object.keys(cikti.tr).length} · TR'de eksik ${eksik.length}`);
}
