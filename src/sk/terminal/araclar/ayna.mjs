#!/usr/bin/env node
/**
 * SK terminali AYNASI (A-9, 2026-10-01) — üç kaynak, üç kopya, tek manifest.
 *
 * Terminalin Android'de kendi ürettiği metin, sayfa ya da kural YOKTUR; üçü
 * de evinden SABİT bir commit'ten okunur (salt okunur `git show`):
 *
 *   1. Dil   — iOS `Localizable.strings` › `sk.terminal.*` · `sk.rozet.*` ·
 *              `sk.zaman.*` + tek anahtarlar (`TEK_ANAHTARLAR`)  →  `dil/{en,tr}.json`
 *              (düz tablo, kabuk gibi).
 *   2. ⓘ     — Server `src/content/sk/info{,-tr}/{terminal,perps,token}`
 *              →  `bilgi/icerik{,-tr}/` (bayt bayt; sha256 manifestte).
 *   3. Kural — Server `sk-piyasa/perps.rules.ts`  →  `kural/perps.rules.ts`
 *              (+ Server'ın vektör dosyası `tests/sk/vektorler/perps-sk1.json`).
 *              Gövde AYNEN; değişen yalnız iki `import type` satırı (paket
 *              yolu yok) — Server'ın prototipten taşırken yaptığının aynısı.
 *
 * `@ch/sk-core` (A-6) doğunca 2 ve 3 paketten gelir; o gün bu araç silinir
 * ve çağıranlar tek `import` satırı değiştirir.
 *
 * Kullanım:  node src/sk/terminal/araclar/ayna.mjs [--dogrula]
 *   --dogrula  kopyalar kaynakla birebir mi (fark varsa çıkış 1; kaynak
 *              repo yoksa çıkış 2 = ÖLÇÜLEMEDİ, yeşil sayılmaz).
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import cogulMetin from '../../../../tools/jest/cogulMetin.js';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = dirname(fileURLToPath(import.meta.url));
const TERMINAL = resolve(BURASI, '..');
const MASA = resolve(TERMINAL, '..', '..', '..', '..');

/** Sabit kaynaklar — değişirse bilerek değişir (DURUM satırıyla). Kök + ref dilim env'iyle ezilebilir (Blok 162). */
const env = (ad, yedek) => process.env[ad] || yedek;
export const KAYNAK = {
  ios: { repo: resolve(MASA, env('SK_TERMINAL_IOS_KOK', 'IOS')), ref: env('SK_TERMINAL_IOS_REF', '700a5aee') }, // RN Onay 282: iOS sk 700a5aee + Server sk 2465258e (yalnız terminal ⓘ chart.nasil[0] + prototip; dil farkı 0); önce RN ayna 25d54998: iOS sk 25d54998 + Server e9c40d31; önce RN ayna fb49bd8e: iOS sk fb49bd8e + Server a2c60f4d; önce RN ayna 3581d767: iOS sk 3581d767; önce 099067d8; önce RN ayna 099067d8: iOS sk 099067d8; önce RN X105 4e819da0; önce RN X85 8c4d4126; önce RN X75: iOS sk 5a22c9fd; önce RN X61: iOS sk ad165ae7 (dil + ⓘ farkı 0; yalnız manifest + kural başlığı); önce RN X55: iOS sk 9c1de915 (dil + ⓘ farkı 0; yalnız manifest + kural başlığı); önce RN X40: iOS sk 2a9a72b2 (dil + ⓘ farkı 0; yalnız manifest + kural başlığı); önce RN Blok 389: iOS sk 810dba66 (381–385); önce RN Blok 379: iOS sk 07948ab5 (Blok 378; iOS 258 grafik OFFLINE `sk.terminal.grafik.sonGorulen` + `sk.terminal.sonGorulenOnce`; önce RN Blok 214 2fc7dabd): iOS Blok 212 (KARAR 91 kesme; önce RN Blok 179 792aa12e) (dil farkı 0; önce Blok 108 b6ae46b1)
  server: { repo: resolve(MASA, env('SK_TERMINAL_SERVER_KOK', 'Server')), ref: env('SK_TERMINAL_SERVER_REF', '2465258e') }, // RN Onay 282: Server sk 2465258e (terminal ⓘ chart.nasil[0] + prototip; perps.rules gövdesi aynı, yalnız kaynak başlığı); önce RN ayna 25d54998: iOS sk 25d54998 + Server e9c40d31; önce RN ayna fb49bd8e: iOS sk fb49bd8e + Server a2c60f4d; önce RN ayna 3581d767: Server sk 52710750; önce fd2323ca; önce RN ayna 099067d8: Server sk fd2323ca; önce RN X105 4caf0f17; önce RN X85 4498dfc4; önce RN X75: Server sk 6a4ea344; önce RN X61: Server sk 239a4ea7 (perps.rules gövdesi aynı, yalnız kaynak başlığı); önce RN X55: Server sk f0c54bea (perps.rules gövdesi aynı, yalnız kaynak başlığı); önce RN X40: Server sk 77e2b8eb (perps.rules gövdesi aynı, kaynak başlığı 3db04970 → 77e2b8eb); önce RN Blok 389: Server sk a79230ba (372 · 374 · 377 · 380); önce RN Blok 379: Server sk aa597097 (1022-S2; ⓘ terminal/equip/battery prototip satırları; önce RN Blok 214 02904ccb): Server Blok 206 (TR okuma 4: F1 · F13 · KARAR 91 kesme; önce RN Blok 179 220571a1 = Server Blok 180 (⊇ 166: ⓘ equip/battery Quantum Reforge · SOR-J `urun` · J1–J9; perps.rules gövdesi aynı; önce Blok 120 b59befa4)
};

const DOGRULA = process.argv.includes('--dogrula');

const goster = (k, yol) => {
  if (!existsSync(k.repo)) {
    console.error(`⚪ ölçülemedi: ${k.repo} yok`);
    process.exit(2);
  }
  return execFileSync('git', ['-C', k.repo, 'show', `${k.ref}:${yol}`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
};

const sha = s => createHash('sha256').update(s).digest('hex');

// ── 1. Dil ─────────────────────────────────────────────────────────────
const ONEKLER = ['sk.terminal.', 'sk.rozet.', 'sk.zaman.'];
/** Önek dışı onaylı CH sözleri (iOS terminalin kullandığı): X135 LAST TRADE rozeti. */
const TEK_ANAHTARLAR = ['terminal.price.lastKnown'];
const alinir = k => ONEKLER.some(o => k.startsWith(o)) || TEK_ANAHTARLAR.includes(k);

const dilTablosu = dil => {
  const yol = `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`;
  const metin = goster(KAYNAK.ios, yol);
  const tablo = {};
  for (const m of metin.matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (alinir(m[1])) {
      tablo[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
    }
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı) — taşınan anahtar "yok" sayılmaz; yoksa boş.
  let sozluk = '';
  try {
    sozluk = execFileSync('git', ['-C', KAYNAK.ios.repo, 'show', `${KAYNAK.ios.ref}:${cogulMetin.cogulYolu(yol)}`], { stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {}
  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(sozluk))) {
    if (alinir(k)) tablo[k] = v;
  }
  return JSON.stringify(Object.fromEntries(Object.entries(tablo).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n';
};

// ── 2. ⓘ sayfaları ────────────────────────────────────────────────────
const GRUPLAR = ['terminal', 'perps', 'token'];

// ── 3. Kural ───────────────────────────────────────────────────────────
const KURAL_YOLU = 'src/features/sk-piyasa/perps.rules.ts';
const KURAL_IMPORTLARI = [
  ["import type { Market, MarketId } from '../sk-cekirdek/sk.config'", "import type { Market, MarketId } from './tipler'"],
  ["import type { Mode } from '../sk-klavye/keyboard.rules'", "import type { Mode } from './tipler'"],
];
const KURAL_BASLIGI =
  `// ⚠ ÜRETİLDİ — elle düzenleme. Kaynak: Server ${KAYNAK.server.ref}:${KURAL_YOLU}\n` +
  '// (`src/sk/terminal/araclar/ayna.mjs`). Gövde bayt bayt; yalnız iki `import type` yolu.\n';

const kural = () => {
  let govde = goster(KAYNAK.server, KURAL_YOLU);
  for (const [eski, yeni] of KURAL_IMPORTLARI) {
    if (!govde.includes(eski)) {
      console.error(`🔴 kural kaynağında beklenen satır yok: ${eski}`);
      process.exit(1);
    }
    govde = govde.replace(eski, yeni);
  }
  return KURAL_BASLIGI + govde;
};

// ── Yaz / doğrula ─────────────────────────────────────────────────────
const dosyalar = {};
for (const dil of ['en', 'tr']) dosyalar[`dil/${dil}.json`] = { ev: 'IOS', icerik: dilTablosu(dil) };
for (const g of GRUPLAR) {
  dosyalar[`bilgi/icerik/${g}.icerik.json`] = { ev: 'Server', icerik: goster(KAYNAK.server, `src/content/sk/info/${g}.icerik.json`) };
  dosyalar[`bilgi/icerik-tr/${g}.icerik.tr.json`] = { ev: 'Server', icerik: goster(KAYNAK.server, `src/content/sk/info-tr/${g}.icerik.tr.json`) };
}
dosyalar['kural/perps.rules.ts'] = { ev: 'Server', icerik: kural() };
// Kural kopyasının kanıtı: Server'ın KENDİ vektör dosyası (jest aynı sayıları yeniden hesaplar).
dosyalar['__tests__/vektorler/perps-sk1.json'] = { ev: 'Server', icerik: goster(KAYNAK.server, 'tests/sk/vektorler/perps-sk1.json') };

const manifest = {
  ne: 'SK terminali aynası (A-9): dil · ⓘ · kural — ev iOS/Server, kopya burada',
  kaynak: { ios: KAYNAK.ios.ref, server: KAYNAK.server.ref },
  dosyalar: Object.fromEntries(
    Object.entries(dosyalar).map(([ad, d]) => [ad, { ev: d.ev, sha256: sha(d.icerik) }]),
  ),
};
dosyalar['AYNA.json'] = { ev: '-', icerik: JSON.stringify(manifest, null, 2) + '\n' };

let fark = 0;
for (const [ad, d] of Object.entries(dosyalar)) {
  const hedef = resolve(TERMINAL, ad);
  if (DOGRULA) {
    const var_ = existsSync(hedef) ? readFileSync(hedef, 'utf8') : null;
    if (var_ !== d.icerik) {
      console.error(`🔴 ${ad} kaynakla uyuşmuyor`);
      fark++;
    }
  } else {
    mkdirSync(dirname(hedef), { recursive: true });
    writeFileSync(hedef, d.icerik);
    console.log(`yazıldı: ${ad}`);
  }
}
if (DOGRULA) {
  if (fark) process.exit(1);
  console.log(`🟢 ayna birebir (${Object.keys(dosyalar).length} dosya · iOS ${KAYNAK.ios.ref} · Server ${KAYNAK.server.ref})`);
}
