#!/usr/bin/env node
/**
 * SK PACKS dil aynası — iOS iki tablosu → düz JSON (A-24, 2026-10-01; KARAR 55
 * genişlemesi 2026-10-03). `tools/sk-kabuk/dil-cikar.mjs` deseni, kendi
 * klasöründe: ortak `src/sk/kabuk/dil/*.json`a yazılmaz (ANDROID-PARITE §2 "Metin").
 *
 *   1. `Localizable.strings` › yalnız `sk.paket.*` (Server i18n aynası, iOS `AppLocale.t`)
 *   2. `SKPaket.strings` › TABLONUN TAMAMI (`paket.*`; iOS `SKPaketMetin.t` — KEYS
 *      sütunu, hediye paketi, yeni ret kodları; iOS d57474b2). İki tablonun anahtar
 *      önekleri ayrık (`sk.paket.` ≠ `paket.`); çakışma olursa 🔴.
 *
 *   3. Server i18n `paket.json` › yalnız `ad.*` + `oran.*` (RN Blok 120, DERSLER KARAR 82; Server Blok 113
 *      b59befa4): paket adı ve oran etiketi → `sk.paket.ad.<id>` · `sk.paket.oran.<paket>.<oran>`. iOS'un
 *      `sk.paket.*` satırları zaten Server i18n aynasıdır; iOS ref'inde bu anahtar VARSA değeri Server'la
 *      bayt bayt aynı olmalı (değilse 🔴), YOKSA (iOS aynası geride — Blok 117 öncesi) Server'dan alınır.
 *      Server SABİT commit'ten okunur (`git show`, tahta `dil/uret.mjs` deseni); `SK_PAKET_SERVER_KOK`
 *      yalnız depo yerini değiştirir (bütün Server worktree'leri aynı nesne deposunu paylaşır).
 *
 * Kaynak iOS'tur ve SALT OKUNUR: varsayılan olarak `../IOS` deposunun
 * `origin/sk` dalından `git show` ile okunur (çalışma ağacı hangi dalda olursa
 * olsun aynı sonuç). `--ios <klasör>` verilirse o klasörün DOSYALARI okunur
 * (ör. `git archive` ile scratchpad'e çıkarılmış kopya).
 *
 * Kullanım:
 *   node src/sk/paket/araclar/ayna.mjs [--ios <klasör> | --ref <git ref>] [--dogrula]
 * Çıkış: 0 🟢 · 1 🔴 (ayrıştı / tablo boş) · 2 ⚪ (kaynak yok — ölçülemedi)
 */
import kardesRef from '../../../../tools/jest/kardesRef.js';
import cogulMetin from '../../../../tools/jest/cogulMetin.js';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAKET = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KOK = resolve(PAKET, '..', '..', '..');
const args = process.argv.slice(2);
const deger = ad => (args.indexOf(ad) >= 0 ? args[args.indexOf(ad) + 1] : undefined);
const DOGRULA = args.includes('--dogrula');
// `SK_AYNA_IOS` (sk_piyasa / bilgi aynasıyla aynı ad, RN Blok 108): iOS dalı `sk`ye inmeden önce o worktree'nin
// DOSYALARI okunur (`--ios` önce gelir). Açık istisna: iOS Blok 102 `sk`de olunca değişken verilmez.
const IOS_KLASORU = deger('--ios') ?? process.env.SK_AYNA_IOS;
// `SK_AYNA_IOS` yoksa filo env'i (`tools/jest/kardesRef.js`, Blok 158/162): kök + ref, `git show`
// (çalışma ağacı hangi dalda olursa olsun).
const KARDES = kardesRef.kardesKaynak('IOS');
const REF = deger('--ref') ?? KARDES.ref;
const IOS_DEPO = KARDES.kok;
/** Server kaynağı (3) — değişirse bilerek değişir (DURUM satırıyla). */
export const SERVER = {
  repo: process.env.SK_PAKET_SERVER_KOK ? resolve(KOK, process.env.SK_PAKET_SERVER_KOK) : resolve(KOK, '..', 'Server'),
  ref: 'b59befa4',
};
const SERVER_ONEKLERI = ['ad.', 'oran.'];

/** iOS tabloları: dosya adı + hangi anahtarlar alınır (`onek` yoksa tablonun tamamı). */
const TABLOLAR = [
  { dosya: 'Localizable.strings', onek: 'sk.paket.' },
  { dosya: 'SKPaket.strings', onek: undefined },
];
const yol = (dil, dosya) => `CryptoHighway/Localization/${dil}.lproj/${dosya}`;

const kaynakOku = (dil, dosya) => {
  if (IOS_KLASORU) {
    const d = resolve(IOS_KLASORU, yol(dil, dosya));
    return existsSync(d) ? { metin: readFileSync(d, 'utf8'), nereden: d } : null;
  }
  if (!existsSync(resolve(IOS_DEPO, '.git'))) return null;
  try {
    const metin = execFileSync('git', ['-C', IOS_DEPO, 'show', `${REF}:${yol(dil, dosya)}`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return { metin, nereden: `IOS ${REF} ${dosya}` };
  } catch {
    return null;
  }
};

const tablo = (metin, onek) => {
  const t = {};
  for (const m of metin.matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (onek === undefined || m[1].startsWith(onek)) t[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  return t;
};

/** Server `paket.json` › `ad.*` + `oran.*` → `sk.paket.<anahtar>`; okunamazsa ⚪. */
const serverTablosu = dil => {
  let metin;
  try {
    metin = execFileSync('git', ['-C', SERVER.repo, 'show', `${SERVER.ref}:src/content/sk/i18n/${dil}/paket.json`], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    console.error(`⚪ ölçülemedi: Server ${SERVER.repo} @ ${SERVER.ref} paket.json (${dil}) okunamadı`);
    process.exit(2);
  }
  const t = {};
  for (const [k, v] of Object.entries(JSON.parse(metin))) {
    if (SERVER_ONEKLERI.some(o => k.startsWith(o))) t[`sk.paket.${k}`] = v;
  }
  return t;
};

let fark = 0;
for (const dil of ['en', 'tr']) {
  const birlesik = {};
  const kaynaklar = [];
  for (const { dosya, onek } of TABLOLAR) {
    const kaynak = kaynakOku(dil, dosya);
    if (!kaynak) {
      // Localizable yoksa iOS deposu yok demektir (⚪). Localizable var ama
      // SKPaket yoksa ref eski ya da tablo silinmiş: ürün kodu bu anahtarları
      // okuyor → yeşil verilemez (🔴).
      if (dosya === 'Localizable.strings') {
        console.error(`⚪ ölçülemedi: iOS ${dil} ${dosya} okunamadı (${IOS_KLASORU ?? `${IOS_DEPO} @ ${REF}`})`);
        process.exit(2);
      }
      console.error(`🔴 iOS ${dil} ${dosya} yok (${IOS_KLASORU ?? `${IOS_DEPO} @ ${REF}`}) — PACKS KEYS/hediye dizeleri okunamaz`);
      process.exit(1);
    }
    const t = tablo(kaynak.metin, onek);
    // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı) — taşınan anahtar "yok" sayılmaz.
    const cogul = kaynakOku(dil, cogulMetin.cogulYolu(dosya));
    for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(cogul?.metin))) {
      if (onek === undefined || k.startsWith(onek)) t[k] = v;
    }
    if (Object.keys(t).length === 0) {
      console.error(`🔴 VAKUM: ${kaynak.nereden} içinde ${onek ?? ''}* anahtarı yok — boş küme hüküm veremez`);
      process.exit(1);
    }
    const cakisan = Object.keys(t).filter(k => k in birlesik);
    if (cakisan.length) {
      console.error(`🔴 ${dil}: iki iOS tablosunda aynı anahtar: ${cakisan.join(', ')}`);
      process.exit(1);
    }
    Object.assign(birlesik, t);
    kaynaklar.push(`${kaynak.nereden} (${Object.keys(t).length})`);
  }
  const server = serverTablosu(dil);
  if (Object.keys(server).length === 0) {
    console.error(`🔴 VAKUM: Server ${SERVER.ref} paket.json (${dil}) içinde ad/oran anahtarı yok`);
    process.exit(1);
  }
  const ayrisan = Object.keys(server).filter(k => k in birlesik && birlesik[k] !== server[k]);
  if (ayrisan.length) {
    console.error(`🔴 ${dil}: iOS ile Server ${SERVER.ref} ayrışıyor: ${ayrisan.join(', ')}`);
    process.exit(1);
  }
  const iosta = Object.keys(server).filter(k => k in birlesik).length;
  Object.assign(birlesik, server);
  kaynaklar.push(`Server ${SERVER.ref} ad/oran (${Object.keys(server).length}; iOS'ta eş ${iosta})`);
  const sirali = Object.fromEntries(Object.entries(birlesik).sort(([a], [b]) => a.localeCompare(b)));
  const hedef = resolve(PAKET, 'dil', `${dil}.json`);
  const cikti = JSON.stringify(sirali, null, 2) + '\n';
  const n = Object.keys(sirali).length;
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 dil/${dil}.json iOS (${kaynaklar.join(' + ')}) ile uyuşmuyor`);
      fark++;
    } else {
      console.log(`🟢 dil/${dil}.json = ${kaynaklar.join(' + ')} (${n} anahtar)`);
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: dil/${dil}.json (${n} anahtar: ${kaynaklar.join(' + ')})`);
  }
}
process.exit(fark ? 1 : 0);
