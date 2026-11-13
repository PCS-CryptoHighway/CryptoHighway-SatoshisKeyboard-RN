#!/usr/bin/env node
/**
 * TRAIN dil tablosu — iOS `Localizable.strings`ten düz JSON'a (Blok 519).
 *
 * iOS Train ekranları (`SK/Train/*`) metni `Localizable`ın `sk.train.*`
 * ailesinden + birkaç ortak anahtardan (durum satırı, terminal sözleri, çip
 * adları) okur. RN aynı baytları aynı kaynaktan alır: kaynak iOS'un
 * `origin/sk` ref'i (`git show`), çalışma ağacı değil. Desen `sefer/dil/cikar.mjs`.
 *
 * Tablo yalnız Train'in OKUDUĞU anahtarları taşır: bütün `sk.train.*` + `EK`.
 * Yeni TR baytı doğmaz — her satır iOS'ta onaylanmış hâliyle gelir.
 *
 * Kullanım: node src/sk/ekranlar/train/dil/cikar.mjs [--ios-repo <yol>] [--ref <ref>] [--dogrula]
 *   çıkış: 0 🟢 · 1 🔴 tablo iOS'tan farklı / anahtar eksik · 2 ⚪ iOS okunamadı
 */
import kardesRef from '../../../../../tools/jest/kardesRef.js';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const BURASI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = (ad, varsayilan) => {
  const i = args.indexOf(ad);
  return i >= 0 ? args[i + 1] : varsayilan;
};
const KARDES = kardesRef.kardesKaynak('IOS');
const IOS = resolve(arg('--ios-repo', KARDES.kok));
const REF = arg('--ref', KARDES.ref);
const DOGRULA = args.includes('--dogrula');

/** `sk.train.*` dışında Train ekranlarının okuduğu anahtarlar (iOS `SK/Train/*` taraması). */
export const EK = [
  'HELP', 'daily.return.cta.continue', 'sk.arcade.filtre.hepsi', 'sk.cekmece.terminal', 'sk.cip.arcade',
  'sk.cip.lessons', 'sk.cip.lfa', 'sk.cip.signal', 'sk.cip.train', 'sk.cip.true.mind', 'sk.cip.tutorials',
  'sk.m3.durum.bos', 'sk.m3.durum.kapali', 'sk.m3.durum.offline', 'sk.m3.durum.soruluyor',
  'sk.m3.piyasa.bilet.longAc', 'sk.m3.piyasa.bilet.shortAc', 'sk.m3.piyasa.emir.al', 'sk.m3.piyasa.emir.sat',
  'sk.m3.piyasa.grafik.giris', 'sk.paket.hata.hesap', 'sk.pil.dojo', 'sk.rozet.sanal', 'sk.terminal.k.size',
  'sk.terminal.long', 'sk.terminal.short', 'sk.terminal.sl', 'sk.terminal.tp', 'tme.day.open', 'tme.day.toGo',
  // R-B (Blok 573): Train grafiğinin yükleme/canlılık satırı (iOS `SKGrafikCanlilikKatmani` + `SKTerminalHatasi.metinAnahtari`).
  'errors.backend.rateLimited', 'errors.http.badRequest', 'sk.terminal.grafik.bekliyor', 'sk.terminal.grafik.canliYok',
  'sk.terminal.grafik.cizimYok', 'sk.terminal.hata.ag', 'sk.terminal.hata.kaynak', 'sk.terminal.kapali',
  // R-A: şeridin okuma düşüşü satırı dokunulur (iOS `SKTurDurumu` a11y ipucu `common.retry`).
  'common.retry',
  // R-C (defter saf sunumu): iOS `SKDefterSunum` P08 likide rozeti + BAŞA BAŞ HAREKETİ kotasyonu.
  'sk.m3.piyasa.pozisyon.likide', 'sk.terminal.karne.basaBas',
  // R-1 (P01 tuşu, iOS `SKP01Tusu.metin`): bağlantı hâlinin iki sözü.
  'sk.rozet.baglaniyor', 'sk.rozet.cevrimdisi',
  // R-2 (P05, iOS `SKP05Parcalari` + `SKKalipTpSlTur` P05 dalı): iz «YOU» · tekrar «henüz mum yok» · BIRAK tuşu.
  'sk.m3.piyasa.sen', 'sk.m3.piyasa.grafik.bos', 'common.skip',
  // R-3 (P03 fiyat üçlüsü, iOS `SKP03FiyatUclusu`): orta sütunun sözü `PRICE`.
  'PRICE',
  // R-6 (P07 tur defteri, iOS `SKP07KarneSunum` parite kartı): makas sözü `SPREAD`.
  'sk.m3.piyasa.defter.makas',
  // R-7 (P08 son kapanış rozeti, iOS `SKP08KarneSunum.kapanis`): CLOSED (LIQUIDATED zaten tabloda).
  'sk.m3.piyasa.pozisyon.kapandi',
];

const oku = (yol, zorunlu) => {
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    if (!zorunlu) return '';
    console.error(`⚪ ölçülemedi: ${IOS} @ ${REF} → ${yol} okunamadı`);
    process.exit(2);
  }
};

const cozumle = metin => {
  const tablo = {};
  const re = /^(?:\/\*.*?\*\/\s*)?"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm;
  for (const m of metin.matchAll(re)) tablo[m[1]] = m[2].replace(/\\(["\\n])/g, (_, c) => (c === 'n' ? '\n' : c));
  return tablo;
};

const istenir = k => k.startsWith('sk.train.') || EK.includes(k);
let fark = 0;

const dilTablosu = dil => {
  const yol = `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`;
  const ham = cozumle(oku(yol, true));
  const sozluk = oku(cogulMetin.cogulYolu(yol), false);
  const tablo = {};
  for (const [k, v] of Object.entries(ham)) if (istenir(k)) tablo[k] = v;
  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(sozluk))) if (istenir(k)) tablo[k] = v;
  for (const kategori of ['one', 'other']) {
    for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(sozluk, { kategori }))) {
      if (istenir(k)) tablo[`${k}#${kategori}`] = v;
    }
  }
  for (const k of EK) {
    if (!(k in tablo)) {
      console.error(`🔴 train/dil: ${dil} '${k}' iOS ${REF}'te yok`);
      fark++;
    }
  }
  return Object.fromEntries(Object.entries(tablo).sort(([a], [b]) => a.localeCompare(b)));
};

const sha = (() => {
  try {
    return execFileSync('git', ['-C', IOS, 'rev-parse', '--short=8', REF], { encoding: 'utf8' }).trim();
  } catch {
    return '?';
  }
})();

for (const dil of ['en', 'tr']) {
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(dilTablosu(dil), null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 train/dil/${dil}.json iOS ${REF} (${sha}) ile uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef} (${Object.keys(JSON.parse(cikti)).length} anahtar · iOS ${REF} @ ${sha})`);
  }
}
if (fark) process.exit(1);
if (DOGRULA) console.log(`🟢 train dil tablosu iOS ${REF} (${sha}) ile birebir`);
