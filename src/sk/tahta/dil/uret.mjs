#!/usr/bin/env node
/**
 * BOARDS DİL tablosu (Blok 110) — Server i18n evinden düz JSON'a. Elle düzenlenmez.
 *
 * Kaynak SALT OKUNUR, SABİT commit'ten (`git show`, terminal `araclar/ayna.mjs` deseni):
 *   · Server Blok 104 `sk-i18n-boards` 4636f503: `src/content/sk/i18n/{en,tr}/{boards,kesimKayit}.json`
 *     (31 + 25 anahtar; TR'si KARAR 81 `i18n.onaysiz.tr` defterinde — tüketici TR'yi gösterir)
 *   · iOS 93907ef7 (`IOS-ayna-104`): aynı 56 anahtarın `Localizable.strings` satırı — `--dogrula`
 *     tablonun iOS ile de bayt bayt eş olduğunu ölçer.
 * Anahtar adı iOS'unki (`sk.boards.*` · `sk.kesimKayit.*`); yer tutucu iOS biçimi (Server `{{pN}}` →
 * tek yer tutucuda `%@`, birden çokta `%N$@` — iOS `ayna.py --i18n` kuralı). Dil seçimi kabuğunki.
 *
 * Kullanım: node src/sk/tahta/dil/uret.mjs [--dogrula]
 *   --dogrula: yazmaz; tablo Server'la ya da iOS'la uyuşmuyorsa 1, kaynak okunamazsa 2 (⚪).
 * Kökler: `SK_TAHTA_SERVER_KOK` (varsayılan ../Server) · `SK_TAHTA_IOS_KOK` (varsayılan ../IOS).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = dirname(fileURLToPath(import.meta.url));
const KOK = resolve(BURASI, '..', '..', '..', '..');
const MASA = resolve(KOK, '..');

/** Sabit kaynaklar — değişirse bilerek değişir (DURUM satırıyla). */
export const KAYNAK = {
  server: { repo: process.env.SK_TAHTA_SERVER_KOK ? resolve(KOK, process.env.SK_TAHTA_SERVER_KOK) : resolve(MASA, 'Server'), ref: '4636f503' },
  ios: { repo: process.env.SK_TAHTA_IOS_KOK ? resolve(KOK, process.env.SK_TAHTA_IOS_KOK) : resolve(MASA, 'IOS'), ref: '93907ef7' },
};
/** Server grubu → iOS anahtar öneki. */
export const GRUPLAR = { boards: 'sk.boards.', kesimKayit: 'sk.kesimKayit.' };

const DOGRULA = process.argv.includes('--dogrula');

const goster = (k, yol) => {
  try {
    return execFileSync('git', ['-C', k.repo, 'show', `${k.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  } catch {
    console.error(`⚪ ölçülemedi: ${k.repo} ${k.ref}:${yol} okunamadı`);
    process.exit(2);
  }
};

/** Server `{{pN}}` → iOS `%@` / `%N$@`. */
export const iosBicimi = deger => {
  const yerler = new Set([...deger.matchAll(/\{\{p(\d+)\}\}/g)].map(m => m[1]));
  return yerler.size <= 1 ? deger.replace(/\{\{p\d+\}\}/g, '%@') : deger.replace(/\{\{p(\d+)\}\}/g, (_, n) => `%${n}$@`);
};

const tablo = dil => {
  const t = {};
  for (const [grup, onek] of Object.entries(GRUPLAR)) {
    const json = JSON.parse(goster(KAYNAK.server, `src/content/sk/i18n/${dil}/${grup}.json`));
    for (const [k, v] of Object.entries(json)) t[onek + k] = iosBicimi(v);
  }
  return Object.fromEntries(Object.entries(t).sort(([a], [b]) => a.localeCompare(b)));
};

const iosTablosu = dil => {
  const t = {};
  const metin = goster(KAYNAK.ios, `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`);
  for (const m of metin.matchAll(/^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    t[m[1].replace(/\\"/g, '"')] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  return t;
};

let kod = 0;
for (const dil of ['en', 'tr']) {
  const t = tablo(dil);
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(t, null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 ${dil}.json Server ${KAYNAK.server.ref} ile uyuşmuyor (yeniden üret: node src/sk/tahta/dil/uret.mjs)`);
      kod = 1;
    }
    const ios = iosTablosu(dil);
    const fark = Object.keys(t).filter(k => ios[k] !== t[k]);
    if (fark.length) {
      console.error(`🔴 ${dil}: iOS ${KAYNAK.ios.ref} ile ${fark.length} anahtar farklı: ${fark.join(', ')}`);
      kod = 1;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${dil}.json (${Object.keys(t).length} anahtar)`);
  }
}
if (DOGRULA && kod === 0) console.log(`🟢 BOARDS dili Server ${KAYNAK.server.ref} = iOS ${KAYNAK.ios.ref} (56 anahtar × 2 dil)`);
process.exit(kod);
