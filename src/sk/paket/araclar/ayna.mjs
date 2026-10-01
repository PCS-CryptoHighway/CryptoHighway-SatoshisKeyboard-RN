#!/usr/bin/env node
/**
 * SK PACKS dil aynası — iOS `Localizable.strings` › `sk.paket.*` → düz JSON
 * (A-24, 2026-10-01). `tools/sk-kabuk/dil-cikar.mjs` deseni, kendi klasöründe:
 * ortak `src/sk/kabuk/dil/*.json`a yazılmaz (ANDROID-PARITE §2 "Metin").
 *
 * Kaynak iOS'tur ve SALT OKUNUR: varsayılan olarak `../IOS` deposunun
 * `origin/sk` dalından `git show` ile okunur (çalışma ağacı hangi dalda olursa
 * olsun aynı sonuç). `--ios <klasör>` verilirse o klasörün DOSYALARI okunur
 * (ör. `git archive` ile scratchpad'e çıkarılmış kopya).
 *
 * Kullanım:
 *   node src/sk/paket/araclar/ayna.mjs [--ios <klasör> | --ref <git ref>] [--dogrula]
 * Çıkış: 0 🟢 · 1 🔴 (ayrıştı) · 2 ⚪ (kaynak yok — ölçülemedi)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAKET = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KOK = resolve(PAKET, '..', '..', '..');
const args = process.argv.slice(2);
const deger = ad => (args.indexOf(ad) >= 0 ? args[args.indexOf(ad) + 1] : undefined);
const DOGRULA = args.includes('--dogrula');
const IOS_KLASORU = deger('--ios');
const REF = deger('--ref') ?? 'origin/sk';
const IOS_DEPO = resolve(KOK, '..', 'IOS');

const ONEK = 'sk.paket.';
const yol = dil => `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`;

const kaynakOku = dil => {
  if (IOS_KLASORU) {
    const dosya = resolve(IOS_KLASORU, yol(dil));
    return existsSync(dosya) ? { metin: readFileSync(dosya, 'utf8'), nereden: dosya } : null;
  }
  if (!existsSync(resolve(IOS_DEPO, '.git'))) return null;
  try {
    const metin = execFileSync('git', ['-C', IOS_DEPO, 'show', `${REF}:${yol(dil)}`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return { metin, nereden: `IOS ${REF}` };
  } catch {
    return null;
  }
};

const tablo = metin => {
  const t = {};
  for (const m of metin.matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (m[1].startsWith(ONEK)) t[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  return Object.fromEntries(Object.entries(t).sort(([a], [b]) => a.localeCompare(b)));
};

let fark = 0;
for (const dil of ['en', 'tr']) {
  const kaynak = kaynakOku(dil);
  if (!kaynak) {
    console.error(`⚪ ölçülemedi: iOS ${dil} Localizable.strings okunamadı (${IOS_KLASORU ?? `${IOS_DEPO} @ ${REF}`})`);
    process.exit(2);
  }
  const t = tablo(kaynak.metin);
  if (Object.keys(t).length === 0) {
    console.error(`🔴 VAKUM: ${kaynak.nereden} içinde ${ONEK}* anahtarı yok — boş küme hüküm veremez`);
    process.exit(1);
  }
  const hedef = resolve(PAKET, 'dil', `${dil}.json`);
  const cikti = JSON.stringify(t, null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 dil/${dil}.json iOS (${kaynak.nereden}) ile uyuşmuyor`);
      fark++;
    } else {
      console.log(`🟢 dil/${dil}.json = ${kaynak.nereden} (${Object.keys(t).length} anahtar)`);
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: dil/${dil}.json (${Object.keys(t).length} anahtar, ${kaynak.nereden})`);
  }
}
process.exit(fark ? 1 : 0);
