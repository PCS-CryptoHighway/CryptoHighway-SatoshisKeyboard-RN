#!/usr/bin/env node
/**
 * ZERO LAW durum sözlüğü aynası — iOS `Extensions&Enums/ZeroLaw.swift`ten `ayna.json`.
 *
 * iOS dil-rol (2026-10-07, KARAR 58 b · 61 a): sözlük bir DURUM SÖZÜDÜR, kazanılmış ad
 * değil → her söz iki dillidir: `static var X: String { dil("EN", "TR") }`. RN'de bu
 * sözler elle yazılmaz; `sifir.ts` yalnız bu JSON'u okur. iOS'a YAZILMAZ: `git show
 * <ref>:<yol>` ile okunur.
 *
 * Kullanım: node src/sk/sifir/uret.mjs [--ios <dizin>] [--ref <ref>] [--dogrula]
 * Çıkış: 0 yeşil · 1 fark / ayrıştırılamayan söz · 2 ölçülemedi (iOS yok)
 */
import kardesRef from '../../../tools/jest/kardesRef.js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const BURASI = dirname(fileURLToPath(import.meta.url));
const KOK = resolve(BURASI, '..', '..', '..');
const args = process.argv.slice(2);
const arg = (ad, v) => (args.indexOf(ad) >= 0 ? args[args.indexOf(ad) + 1] : v);
// Kök + ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162); bayraklar önce gelir.
const KARDES = kardesRef.kardesKaynak('IOS');
const IOS = resolve(arg('--ios', KARDES.kok));
const REF = arg('--ref', KARDES.ref);
const DOGRULA = args.includes('--dogrula');
const HEDEF = resolve(BURASI, 'ayna.json');
const YOL = 'CryptoHighway/Extensions&Enums/ZeroLaw.swift';

let kaynak = null;
if (existsSync(join(IOS, '.git'))) {
  try {
    kaynak = execFileSync('git', ['-C', IOS, 'show', `${REF}:${YOL}`], { encoding: 'utf8', maxBuffer: 16 << 20 });
  } catch {
    kaynak = null;
  }
}
if (kaynak === null) {
  console.error(`⚪ ölçülemedi: iOS ${IOS} @ ${REF}:${YOL} okunamadı`);
  process.exit(2);
}

const eksikler = [];
/** `static var ad: String { dil("EN", "TR") }` → { en, tr }. Tek dilli eski biçim KABUL EDİLMEZ (TR boş kalırdı). */
const soz = ad => {
  const m = new RegExp(`static var ${ad}: String \\{ dil\\("([^"]+)", "([^"]+)"\\) \\}`).exec(kaynak);
  if (!m) eksikler.push(ad);
  return m ? { en: m[1], tr: m[2] } : null;
};
/** `static func toTarget(_ target: Int) -> String { dil("TO \(target)", "HEDEF \(target)") }` → `%d` kalıbı. */
const hedefKalibi = () => {
  const m = /static func toTarget\(_ (\w+): Int\) -> String \{ dil\("([^"]+)", "([^"]+)"\) \}/.exec(kaynak);
  if (!m) {
    eksikler.push('toTarget');
    return null;
  }
  const yer = `\\(${m[1]})`;
  const kalip = s => (s.includes(yer) ? s.split(yer).join('%d') : (eksikler.push(`toTarget(${s})`), null));
  return { en: kalip(m[2]), tr: kalip(m[3]) };
};
const sabit = ad => {
  const m = new RegExp(`static let ${ad}\\s*=\\s*"([^"]+)"`).exec(kaynak);
  if (!m) eksikler.push(ad);
  return m?.[1] ?? null;
};

const ayna = {
  // Ref adı gömülmez (env'e göre değişir, `--dogrula` env'den bağımsız kalsın; Blok 162).
  kaynak: { kural: `tools/jest/kardesRef.js (filo env; varsayılan ../IOS @ ${kardesRef.VARSAYILAN_REF})`, dosya: YOL },
  sozluk: {
    dayOne: soz('dayOne'),
    notYet: soz('notYet'),
    unsealed: soz('unsealed'),
    unmarked: soz('unmarked'),
    unmeasured: soz('unmeasured'),
    unknown: soz('unknown'),
  },
  toTarget: hedefKalibi(),
  dayOneTight: sabit('dayOneTight'),
  unknownTight: sabit('unknownTight'),
};

if (eksikler.length) {
  console.error(`🔴 ayrıştırılamadı (iOS ZeroLaw şekli değişti?): ${eksikler.join(', ')}`);
  process.exit(1);
}

const cikti = JSON.stringify(ayna, null, 2) + '\n';
if (DOGRULA) {
  if ((existsSync(HEDEF) ? readFileSync(HEDEF, 'utf8') : '') !== cikti) {
    console.error(`🔴 sifir/ayna.json iOS @ ${REF} ile uyuşmuyor — yeniden üret: node src/sk/sifir/uret.mjs`);
    process.exit(1);
  }
  console.log(`🟢 ZeroLaw aynası iOS @ ${REF} ile aynı`);
} else {
  writeFileSync(HEDEF, cikti);
  console.log(`yazıldı: ${HEDEF}`);
}
