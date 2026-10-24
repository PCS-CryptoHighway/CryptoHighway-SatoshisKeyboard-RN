#!/usr/bin/env node
/**
 * Blok 100 · Daily Return (a) DİL tablosu — iOS `Localizable.strings`ten düz JSON'a
 * (A-15 `ayarlar/dil/uret.mjs` deseni). Elle düzenlenmez.
 *
 * Kaynak SALT OKUNUR: iOS çalışma kopyası (`--ios` → `SK_IOS_KOK` → `SK_AYNA_IOS`, yoksa hata; nöbet ref'i 5ffac2fa).
 * Anahtarlar AŞAĞIDA ADIYLA: `DailyReturnActivityCard` ile `DailyReturnSceneHost`
 * CTA bölümünün okuduğu sözler (Blok 115: sahnenin tamamı + taç); önek süpürmesi yok. Ödül duvarının tek metni
 * (`sk.terminal.hata.hesapBagla`) Server aynasından (`tT`), hata metinleri ortak
 * `errors.*` tablosundan — burada yok.
 *
 * Kullanım: node src/sk/ekranlar/gunlukDonus/dil/uret.mjs [--ios <yol>] [--dogrula]
 *   --dogrula: yazmaz; tablo iOS'la uyuşmuyorsa 1, iOS yoksa 2 (⚪).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iosKoku } from '../../../../../tools/iosKok.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
// `etiket.ready` / `etiket.tomorrow` iOS birlesim-6'da (4189979e) doğdu; kökte yoksa 🔴 dürüst.
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` (`SK_AYNA_IOS` takma ad) → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = iosKoku(args);
const DOGRULA = args.includes('--dogrula');

export const ANAHTARLAR = [
  // DailyReturnActivityCard
  'activity.dailyReturn.title', 'activity.dailyReturn.ready', 'activity.dailyReturn.sealed',
  'activity.dailyReturn.dayYours', 'etiket.ready', 'etiket.tomorrow',
  // DailyReturnSceneHost › ctaSection · claimedState · errorCard
  'daily.claimDay', 'daily.return.claimed', 'daily.tryAgain',
  // Blok 115 (b) — DailyReturnSceneHost › header · streakSection · todayFocusCard · footer
  'daily.header.plain', 'daily.header.order',
  'daily.return.header.plain', 'daily.return.header.titled', 'daily.return.header.vigil',
  'daily.returnStreak.day', 'daily.returnStreak.zero', 'daily.returnStreak.best', 'daily.return.trackKept',
  'a11y.noun.dayReturnStreak', 'a11y.noun.bestReturnStreak',
  'dailyReturn.chip.day',
  'daily.return.memory.plain', 'daily.return.memory.titled', 'daily.return.memory.chain',
  'daily.return.memory.seatOrder', 'daily.return.memory.breakKept',
  'daily.order.lead', 'daily.order.rank', 'daily.transparency',
  // claimedState › CONTINUE / BACK TO THE MAT · HighwayPassProximityNudge
  'daily.return.cta.continue', 'daily.return.cta.backToMat',
  'daily.nudge.closing', 'daily.nudge.closing.sub', 'daily.nudge.proximity', 'daily.nudge.top', 'daily.nudge.momentum',
  'daily.closing.hour', 'daily.closing.hours', 'daily.closing.days',
  // DailyReturnViewModel › pendingCrown (sahne kapanışında taç)
  'daily.ms.vigil.title', 'daily.ms.vigil.sub', 'daily.ms.circle.title', 'daily.ms.circle.sub',
  // Blok 121 — DailyReturnReminderScheduler (başlık · gövde) · rewardHint · NotificationDeniedBridge
  'push.daily.title', 'push.daily.body', 'daily.waiting', 'notif.denied.title', 'notif.denied.body',
  // Blok 123 — LFAStreakReminderScheduler (22 sa söz · D3 72 sa söz); kapı aynı (`hatirlatici.ts`)
  'push.streakRisk.title', 'push.streakRisk.body', 'push.d3.title', 'push.d3.body',
];

const oku = dil => {
  const yol = resolve(IOS, `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`);
  if (!existsSync(yol)) return null;
  const hepsi = {};
  for (const m of readFileSync(yol, 'utf8').matchAll(/^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    hepsi[m[1].replace(/\\"/g, '"')] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı) — taşınan anahtar "yok" sayılmaz.
  const sozluk = cogulMetin.cogulYolu(yol);
  Object.assign(hepsi, cogulMetin.cogulMetinleri(existsSync(sozluk) ? readFileSync(sozluk) : ''));
  const tablo = {};
  const eksik = [];
  for (const k of ANAHTARLAR) {
    if (k in hepsi) tablo[k] = hepsi[k];
    else eksik.push(k);
  }
  return { tablo: Object.fromEntries(Object.entries(tablo).sort(([a], [b]) => a.localeCompare(b))), eksik };
};

let kod = 0;
for (const dil of ['en', 'tr']) {
  const sonuc = oku(dil);
  if (!sonuc) {
    console.error(`⚪ ölçülemedi: ${IOS} altında ${dil}.lproj yok`);
    process.exit(2);
  }
  if (sonuc.eksik.length) {
    console.error(`🔴 ${dil}: iOS'ta olmayan ${sonuc.eksik.length} anahtar: ${sonuc.eksik.join(', ')}`);
    kod = 1;
  }
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(sonuc.tablo, null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 ${dil}.json iOS ile uyuşmuyor (yeniden üret: node src/sk/ekranlar/gunlukDonus/dil/uret.mjs)`);
      kod = 1;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${dil}.json (${Object.keys(sonuc.tablo).length} anahtar)`);
  }
}
if (DOGRULA && kod === 0) console.log(`🟢 Daily Return dili iOS ile aynı (${ANAHTARLAR.length} anahtar × 2 dil)`);
process.exit(kod);
