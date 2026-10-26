#!/usr/bin/env node
/**
 * UYANIŞ AYNASI (A-8, 2026-10-01) — iOS ve Server kaynaklarından RN JSON'una.
 * Emsal: `tools/sk-kabuk/dil-cikar.mjs` + `bilgi-ayna.mjs` (A-10). Kaynaklar
 * SALT OKUNUR; RN tarafı ELLE düzenlenmez, bu betik yeniden üretir.
 *
 *   · `src/sk/uyanis/dil/{en,tr}.json`
 *       ← iOS `Localization/{en,tr}.lproj/SKUyanis.strings` (uyanış + eşik; TÜM anahtarlar)
 *       + iOS `Localizable.strings` › `sk.iz.*` (kaynak izi balonu) + `guest.entry.*` ve
 *         misafir kapısının birkaç genel anahtarı (`GENEL`) + Arcade katalog sözü (`ARCADE_KATALOG`)
 *       + iOS `SKUyanis.stringsdict` çoğulları (`anahtar#one` · `#other`; KARAR 88 / iOS 143)
 *   · `src/sk/uyanis/yasal/disclaimer.ayna.json`
 *       ← Server `src/features/app/disclaimer.config.ts` › `DEFAULT_DISCLAIMERS` +
 *         `DEFAULT_DISCLAIMERS_TR` (TS derlenir ve DEĞERLENDİRİLİR: metin bayt bayt
 *         Server'ın kendi `join('\n\n')` çıktısıdır, elle kopya değil)
 *       + `android.{en,tr}.firstLaunch.body` ← Server `platformaGore(…, 'android')` (Blok 473 ·
 *         onay 117 Y-2: onaylı D-2 baytı; yalnız gövde farklıdır; kök `en`/`tr` Apple-only kalır)
 *   · `src/sk/uyanis/iz/sayfalar.json`
 *       ← iOS `SK/KaynakIzi/SKKaynakIziSayfalari.swift` (Server `kaynak-izi/kayit.json`dan
 *         üretilmiş ⓘ sayfası → iz kodları tablosu)
 *   · `src/sk/uyanis/AYNA.json` — her kaynağın sha256'sı (nöbet yeniden ölçer)
 *
 * ⚠ HUKUKİ METNE DOKUNULMAZ: yedek metin Server'la birebir; fark = 🔴.
 *
 * Kullanım: [SK_AYNA_SERVER=<Server kökü>] [SK_IOS_KOK=<iOS kökü>] node tools/sk-uyanis/ayna.mjs [--dogrula]
 *   0 eş · 1 fark · 2 ölçülemedi (kaynak klasörü yok)
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { ustuneUygula } from '../dil-ustune.mjs';
import { cogulDuzle, plistCoz } from '../../src/sk/ekranlar/ilerleme/kaynak/cikar.mjs';
import cogulMetin from '../jest/cogulMetin.js';
import { iosKoku } from '../iosKok.mjs';

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` (`SK_AYNA_IOS` takma ad) → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = resolve(iosKoku(), 'CryptoHighway');
// `SK_AYNA_SERVER`: Server kökü başka bir worktree'deyse (ör. Server dalı henüz
// `sk`ye birleşmemişken RN aynası o dala eşitlenir). Yoksa kardeş `../Server`.
const SERVER = resolve(process.env.SK_AYNA_SERVER || resolve(KOK, '..', 'Server'), 'src');
const HEDEF = resolve(KOK, 'src', 'sk', 'uyanis');
const DOGRULA = process.argv.includes('--dogrula');

const sha = m => createHash('sha256').update(m).digest('hex');
const oku = yol => {
  if (!existsSync(yol)) {
    console.error(`⚪ ölçülemedi: ${yol} yok`);
    process.exit(2);
  }
  return readFileSync(yol, 'utf8');
};

const stringsAyristir = (metin, suz = () => true) => {
  const tablo = {};
  for (const m of metin.matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (!suz(m[1])) continue;
    tablo[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
  }
  return tablo;
};

/** Eşik + misafir kapısının (Guest 17+) iOS `Localizable.strings` anahtarları. */
const GENEL = [
  'common.cancel', 'common.ok', 'common.error', 'errors.unknown', 'auth.dob', 'auth.fault.ageGate',
  'auth.guest.passage', 'auth.loading.openingGate',
  "The gate didn't open. Check your connection and tap Set Out again.",
];

/**
 * KARAR 88 (a) (iOS 143): Arcade tur sonucu cümlesi ve yön sözü tek kaynaktan — onaylı
 * katalog `sk.arcade.*` (Server i18n `arcade:` aynası). Uyanışın kendi literali kalktı.
 */
const ARCADE_KATALOG = ['sk.arcade.up', 'sk.arcade.down', 'sk.arcade.gitti', 'sk.arcade.gitti.kucuk'];
/** `SKUyanis.stringsdict` çoğulları (iOS 143: "1 player live"). */
const UYANIS_COGULLAR = ['uyanis.tablo.canli'];

const kaynaklar = {};
const ciktilar = {};

// ── 1 · Dil ────────────────────────────────────────────────────────────────
const dilTablolari = {};
for (const dil of ['en', 'tr']) {
  const uyanisYol = resolve(IOS, `Localization/${dil}.lproj/SKUyanis.strings`);
  const genelYol = resolve(IOS, `Localization/${dil}.lproj/Localizable.strings`);
  const u = oku(uyanisYol);
  const g = oku(genelYol);
  kaynaklar[`IOS/Localization/${dil}.lproj/SKUyanis.strings`] = sha(u);
  const sozlukYol = resolve(IOS, `Localization/${dil}.lproj/SKUyanis.stringsdict`);
  const sz = oku(sozlukYol);
  kaynaklar[`IOS/Localization/${dil}.lproj/SKUyanis.stringsdict`] = sha(sz);
  const sozluk = plistCoz(sz);
  const cogullar = {};
  for (const k of UYANIS_COGULLAR) {
    if (!sozluk[k]) {
      console.error(`🔴 SKUyanis.stringsdict ${dil}: ${k} yok`);
      process.exit(1);
    }
    const d = cogulDuzle(sozluk[k]);
    cogullar[`${k}#one`] = d.one;
    cogullar[`${k}#other`] = d.other;
  }
  const genelSuz = k => k.startsWith('sk.iz.') || k.startsWith('guest.entry.') || GENEL.includes(k) || ARCADE_KATALOG.includes(k);
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı, `tools/jest/cogulMetin.js`) — taşınan anahtar
  // "yok" sayılmaz. Uyanışın kendi `#one/#other` diye düzlediği çoğullar düz kopya olarak girmez.
  const genelSozlukYol = cogulMetin.cogulYolu(genelYol);
  const genelCogul = cogulMetin.cogulMetinleri(existsSync(genelSozlukYol) ? readFileSync(genelSozlukYol) : '');
  const tablo = {
    ...stringsAyristir(u),
    ...cogulMetin.cogulMetinleri(sz, { haric: UYANIS_COGULLAR }),
    ...stringsAyristir(g, genelSuz),
    ...Object.fromEntries(Object.entries(genelCogul).filter(([k]) => genelSuz(k))),
    ...cogullar,
  };
  dilTablolari[dil] = Object.fromEntries(Object.keys(tablo).sort().map(k => [k, tablo[k]]));
}
// iOS'tan önce uygulanan KARAR 60 satırı (tools/dil-ustune.mjs) — kendiliğinden kapanır.
const ustune = ustuneUygula('uyanis', dilTablolari);
for (const ileti of ustune) console.error(ileti);
for (const dil of ['en', 'tr']) ciktilar[`dil/${dil}.json`] = JSON.stringify(dilTablolari[dil], null, 2) + '\n';

// ── 2 · Yasal uyarı (Server evi) ─────────────────────────────────────────────
{
  const yol = resolve(SERVER, 'features/app/disclaimer.config.ts');
  const kaynak = oku(yol);
  kaynaklar['Server/src/features/app/disclaimer.config.ts'] = sha(kaynak);
  const ts = createRequire(resolve(KOK, 'package.json'))('typescript');
  const js = ts.transpileModule(kaynak, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
  const modul = { exports: {} };
  vm.runInNewContext(js, { module: modul, exports: modul.exports, require: () => ({}) });
  const { DEFAULT_DISCLAIMERS: en, DEFAULT_DISCLAIMERS_TR: tr } = modul.exports;
  if (!en?.firstLaunch?.body || !tr?.firstLaunch?.body) {
    console.error('🔴 disclaimer.config.ts: DEFAULT_DISCLAIMERS(_TR) okunamadı');
    process.exit(1);
  }
  // Android varyantı Server'ın kendi işleviyle (D-2 baytı elle kopyalanmaz).
  const { platformaGore, ANDROID_ABONELIK_MADDESI: madde } = modul.exports;
  if (typeof platformaGore !== 'function' || !madde?.en?.android || !madde?.tr?.android) {
    console.error('🔴 disclaimer.config.ts: platformaGore / ANDROID_ABONELIK_MADDESI okunamadı');
    process.exit(1);
  }
  // Aynada yalnız FARKLI alan tutulur (gövde): kalan alanlar Apple yüküyle aynı olmalı —
  // değilse sessiz kayıp olurdu, 🔴. (Tam kopya P1X ayna borcunu da ikiye katlardı.)
  const android = {};
  for (const [dil, yuk] of [['en', en], ['tr', tr]]) {
    const v = platformaGore(yuk, dil, 'android');
    const apple = yuk.firstLaunch.body;
    const govde = v.firstLaunch.body;
    if (JSON.stringify({ ...v, firstLaunch: { ...v.firstLaunch, body: apple } }) !== JSON.stringify(yuk)) {
      console.error(`🔴 disclaimer ${dil}: platformaGore gövde dışında da değiştiriyor — ayna yalnız gövdeyi taşır`);
      process.exit(1);
    }
    if (apple.includes('Google Play') || govde.split(madde[dil].android).length !== 2) {
      console.error(`🔴 disclaimer ${dil}: Apple-only gövdede Google Play var ya da Android gövdede D-2 maddesi tek değil`);
      process.exit(1);
    }
    android[dil] = { firstLaunch: { body: govde } };
  }
  ciktilar['yasal/disclaimer.ayna.json'] = JSON.stringify({ en, tr, android }, null, 2) + '\n';
}

// ── 3 · Kaynak izi: ⓘ sayfası → kodlar ────────────────────────────────────────
{
  const yol = resolve(IOS, 'SK/KaynakIzi/SKKaynakIziSayfalari.swift');
  const kaynak = oku(yol);
  kaynaklar['IOS/SK/KaynakIzi/SKKaynakIziSayfalari.swift'] = sha(kaynak);
  const tablo = {};
  for (const m of kaynak.matchAll(/^\s*"([a-z0-9.]+)":\s*\[([^\]]*)\]/gim)) {
    tablo[m[1]] = [...m[2].matchAll(/"([A-Z0-9]{8})"/g)].map(x => x[1]);
  }
  if (Object.keys(tablo).length === 0) {
    console.error('🔴 SKKaynakIziSayfalari.swift: tablo okunamadı');
    process.exit(1);
  }
  ciktilar['iz/sayfalar.json'] = JSON.stringify(tablo, null, 2) + '\n';
}

// ── Manifest ───────────────────────────────────────────────────────────────
const manifest = {
  ne: 'Uyanış aynası (A-8): iOS SKUyanis.strings + sk.iz.* · Server disclaimer.config.ts · iOS kaynak izi tablosu',
  kaynaklar,
  ciktilar: Object.fromEntries(Object.entries(ciktilar).map(([ad, m]) => [ad, sha(m)])),
};
ciktilar['AYNA.json'] = JSON.stringify(manifest, null, 2) + '\n';

let fark = ustune.length;
for (const [ad, metin] of Object.entries(ciktilar)) {
  const yol = resolve(HEDEF, ad);
  if (DOGRULA) {
    if (!existsSync(yol) || readFileSync(yol, 'utf8') !== metin) {
      console.error(`🔴 src/sk/uyanis/${ad} kaynağıyla uyuşmuyor`);
      fark++;
    }
  } else {
    mkdirSync(dirname(yol), { recursive: true });
    writeFileSync(yol, metin);
  }
}
if (DOGRULA) {
  if (fark) process.exit(1);
  console.log(`🟢 uyanış aynası kaynakla birebir (${Object.keys(ciktilar).length} dosya)`);
} else {
  console.log(`yazıldı: ${Object.keys(ciktilar).length} dosya`);
}
