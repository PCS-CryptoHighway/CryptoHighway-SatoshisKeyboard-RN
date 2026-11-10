#!/usr/bin/env node
/**
 * BOARDS DİL tablosu (Blok 110) — Server i18n evinden düz JSON'a. Elle düzenlenmez.
 *
 * Kaynak SALT OKUNUR, SABİT commit'ten (`git show`, terminal `araclar/ayna.mjs` deseni):
 *   · Server Blok 127 `sk-tr-onay-124` da66ca27 (Blok 133; önce Blok 104 4636f503):
 *     `src/content/sk/i18n/{en,tr}/{boards,kesimKayit}.json` (31 + 25 anahtar; 104 → 127 farkı yalnız TR
 *     `boards:kulvar.play` "Kripto piyasası" + `boards:sirada` "{{p1}} SIRALANDI", KARAR 81 c onayı)
 *   · iOS 93907ef7 (`IOS-ayna-104`): aynı 56 anahtarın `Localizable.strings` satırı — `--dogrula`
 *     tablonun iOS ile de bayt bayt eş olduğunu ölçer.
 *   · RN X61: pin Server sk 239a4ea7 · iOS sk ad165ae7 — tek bayt `sk.boards.katil.arena` TR «Royale maçı» (Server Blok 438-S
 *     f6b6b3d2 · iOS Blok 462 6aba6f9d, Onay 106, KARAR 123 a); öteki 57 anahtar aynı.
 *   · RN Blok 214: pin Server 206 02904ccb · iOS 212 2fc7dabd (TR okuma 4, KARAR 91).
 *   · RN Blok 179: pin Server 180 220571a1 (Server 166 `puan_one/_other`) · iOS 185 792aa12e (iOS 178
 *     `Localizable.stringsdict` `sk.boards.puan`). ÇOĞUL SÖZLEŞMESİ (iOS 178 = Server): Server `K_one` ·
 *     `K_other` → tabloda `K` = `other` (iOS `.strings` satırı) + `K#one` · `K#other` (iOS stringsdict
 *     varyantları; `dil.ts › tahtaCogulTf` kategoriyi sayıdan seçer). TR one = other. iOS çoğul açılımı
 *     tek yer tutucuyu `%1$@` yazar → karşılaştırmada `%@` ile eş sayılır (`tekKonum`).
 * Anahtar adı iOS'unki (`sk.boards.*` · `sk.kesimKayit.*`); yer tutucu iOS biçimi (Server `{{pN}}` →
 * tek yer tutucuda `%@`, birden çokta `%N$@` — iOS `ayna.py --i18n` kuralı). Dil seçimi kabuğunki.
 *
 * Kullanım: node src/sk/tahta/dil/uret.mjs [--dogrula]
 *   --dogrula: yazmaz; tablo Server'la ya da iOS'la uyuşmuyorsa 1, kaynak okunamazsa 2 (⚪).
 * Kökler: `SK_TAHTA_SERVER_KOK` (varsayılan ../Server) · `SK_TAHTA_IOS_KOK` (varsayılan ../IOS).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import cogulMetin from '../../../../tools/jest/cogulMetin.js';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = dirname(fileURLToPath(import.meta.url));
const KOK = resolve(BURASI, '..', '..', '..', '..');
const MASA = resolve(KOK, '..');

/** Sabit kaynaklar — değişirse bilerek değişir (DURUM satırıyla). */
export const KAYNAK = {
  // Pin'li kaynak; kök + ref dilim env'iyle ezilebilir (`tahta_serit.py` ile aynı adlar, Blok 162).
  server: { repo: process.env.SK_TAHTA_SERVER_KOK ? resolve(KOK, process.env.SK_TAHTA_SERVER_KOK) : resolve(MASA, 'Server'), ref: process.env.SK_TAHTA_SERVER_REF || 'fd2323ca' },
  ios: { repo: process.env.SK_TAHTA_IOS_KOK ? resolve(KOK, process.env.SK_TAHTA_IOS_KOK) : resolve(MASA, 'IOS'), ref: process.env.SK_TAHTA_IOS_REF || '099067d8' },
};
/**
 * iOS GECİKMESİ (Blok 133, kendiliğinden kapanır): Server 127 iki TR satırını değiştirdi, iOS aynası
 * (`ayna.py --i18n` ← 127) henüz commit'li değil. Bu anahtarlarda iOS ref'i Server'ın ÖNCEKİ ref'inin
 * değerini taşımalı (başka bir fark 🔴); RN tablosu yeni Server'ı. iOS yetişince (iOS = tablo) istisna
 * bayattır → 🔴, buradan silinir. Nöbet `tahta_serit` B6 aynı listeyi okur.
 */
// RN Blok 179: iOS 185 (792aa12e) iki satıra yetişti → liste boş (mekanizma kalır, bir sonraki gecikme için).
export const IOS_GECIKME = { onceki: '4636f503', tr: [] };
/** Server grubu → iOS anahtar öneki. */
export const GRUPLAR = { boards: 'sk.boards.', kesimKayit: 'sk.kesimKayit.' };

const DOGRULA = process.argv.includes('--dogrula');

const goster = (k, yol, ref = k.ref) => {
  try {
    return execFileSync('git', ['-C', k.repo, 'show', `${ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  } catch {
    console.error(`⚪ ölçülemedi: ${k.repo} ${ref}:${yol} okunamadı`);
    process.exit(2);
  }
};

/** Server `{{pN}}` → iOS `%@` / `%N$@`. */
export const iosBicimi = deger => {
  const yerler = new Set([...deger.matchAll(/\{\{p(\d+)\}\}/g)].map(m => m[1]));
  return yerler.size <= 1 ? deger.replace(/\{\{p\d+\}\}/g, '%@') : deger.replace(/\{\{p(\d+)\}\}/g, (_, n) => `%${n}$@`);
};

/** Server i18next çoğulu (`K_one` · `K_other`) → `K` (= other) + `K#one` · `K#other`; gerisi düz. */
export const sunucuSatirlari = (onek, json) => {
  const t = {};
  for (const [k, v] of Object.entries(json)) {
    const m = k.match(/^(.+)_(one|other)$/);
    if (!m) {
      t[onek + k] = iosBicimi(v);
      continue;
    }
    t[`${onek}${m[1]}#${m[2]}`] = iosBicimi(v);
    if (m[2] === 'other') t[onek + m[1]] = iosBicimi(v);
  }
  return t;
};

/** iOS çoğul açılımı tek yer tutucuyu konumlu yazar (`%1$@`); tek konumlu metinde `%@` ile eş. */
export const tekKonum = s => (typeof s === 'string' && !/%[2-9]\$/.test(s) ? s.replace(/%1\$/g, '%') : s);

const tablo = (dil, ref = KAYNAK.server.ref) => {
  const t = {};
  for (const [grup, onek] of Object.entries(GRUPLAR)) {
    const json = JSON.parse(goster(KAYNAK.server, `src/content/sk/i18n/${dil}/${grup}.json`, ref));
    Object.assign(t, sunucuSatirlari(onek, json));
  }
  return Object.fromEntries(Object.entries(t).sort(([a], [b]) => a.localeCompare(b)));
};

const iosTablosu = dil => {
  const t = {};
  const yol = `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`;
  const metin = goster(KAYNAK.ios, yol);
  for (const m of metin.matchAll(/^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    t[m[1].replace(/\\"/g, '"')] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı) — taşınan anahtar "yok" sayılmaz; yoksa boş.
  let sozluk = '';
  try {
    sozluk = execFileSync('git', ['-C', KAYNAK.ios.repo, 'show', `${KAYNAK.ios.ref}:${cogulMetin.cogulYolu(yol)}`], { stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {}
  const c = { ...t, ...cogulMetin.cogulMetinleri(sozluk) };
  // Blok 179: stringsdict varyantları `K#one` · `K#other` (iOS 178 çoğul sözleşmesi).
  for (const kategori of ['one', 'other']) {
    for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(sozluk, { kategori }))) c[`${k}#${kategori}`] = v;
  }
  return c;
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
    const gecikme = IOS_GECIKME[dil] ?? [];
    const onceki = gecikme.length ? tablo(dil, IOS_GECIKME.onceki) : {};
    const fark = Object.keys(t).filter(k => tekKonum(ios[k]) !== tekKonum(t[k]) && !(gecikme.includes(k) && ios[k] === onceki[k]));
    if (fark.length) {
      console.error(`🔴 ${dil}: iOS ${KAYNAK.ios.ref} ile ${fark.length} anahtar farklı: ${fark.join(', ')}`);
      kod = 1;
    }
    const bayat = gecikme.filter(k => ios[k] === t[k] || !(k in t));
    if (bayat.length) {
      console.error(`🔴 ${dil}: iOS gecikmesi bayat (iOS yetişti ya da anahtar yok): ${bayat.join(', ')} — IOS_GECIKME'den sil`);
      kod = 1;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${dil}.json (${Object.keys(t).length} anahtar)`);
  }
}
if (DOGRULA && kod === 0) {
  const g = IOS_GECIKME.tr.length;
  console.log(`🟢 BOARDS dili Server ${KAYNAK.server.ref} = iOS ${KAYNAK.ios.ref} (56 anahtar + 1 çoğul × 2 dil` +
    (g ? `; iOS gecikmesi ${g} TR anahtar = Server ${IOS_GECIKME.onceki} değeri, iOS 127 aynası bekleniyor)` : ')'));
}
process.exit(kod);
