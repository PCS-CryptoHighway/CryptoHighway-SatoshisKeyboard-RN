#!/usr/bin/env node
/**
 * A-15 · Ayarlar + istatistik DİL tablosu — iOS `Localizable.strings`ten
 * düz JSON'a (A-10 `tools/sk-kabuk/dil-cikar.mjs` deseni, ANDROID-PARITE §2).
 *
 * Kaynak SALT OKUNUR: iOS kökü (`--ios` ya da `SK_IOS_KOK`; yoksa hata). Dört ekranın
 * (`NotificationsSettingsView` · `GraphicsSettingsView` · `UpdatePasswordView`
 * · `UserStats`) ve onların çağırdığı iOS parçalarının (`MarketingConsentSheet`
 * · `EffectQuality` · `PasswordPolicy` · `ZeroLaw` · `SealedRankEntry`) okuduğu
 * anahtarlar AŞAĞIDA ADIYLA; önek süpürmesi yok — tablo yalnız bu dilimin.
 * Ortak JSON'a yazılmaz (`src/localization/**`, `src/sk/kabuk/dil/**`).
 *
 * Kullanım: node src/sk/ekranlar/ayarlar/dil/uret.mjs [--ios <yol>] [--dogrula]   (yoksa `SK_IOS_KOK`)
 *   --dogrula: yazmaz; tablo iOS'la uyuşmuyorsa 1, iOS (ya da kök) yoksa 2 (⚪).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const iosIx = args.indexOf('--ios');
// Kök (RN 357, öteki üreteçlerle aynı sıra): `--ios <yol>` → `SK_IOS_KOK` → açık hata. Sessiz `../IOS`
// varsayılanı YOK: RN 350'de eski kardeş klasör tabloya eski sözleri geri yazdı (nöbet `uretec_ios_kok`).
const iosKaynak = iosIx >= 0 ? args[iosIx + 1] : process.env.SK_IOS_KOK;
if (!iosKaynak || iosKaynak.startsWith('--')) {
  console.error('⚪ ölçülemedi: iOS kökü verilmedi — `--ios <yol>` ya da `SK_IOS_KOK` ver (sessiz ../IOS varsayılanı yok)');
  process.exit(2);
}
const IOS = resolve(iosKaynak);
const DOGRULA = args.includes('--dogrula');

// `EffectQuality.detailLines`: `settings.graphics.preset.d.<ad>.<1…n>`.
const DOKUM = { lowPower: 6, performance: 5, balanced: 5, medium: 4, max: 4, ultra: 4 };
const PRESETLER = Object.keys(DOKUM);

export const ANAHTARLAR = [
  // sayfa başlıkları (`.pageTitle`)
  'page.notifications', 'page.graphics', 'page.updatePassword', 'page.statistics',
  // ortak
  'common.cancel', 'common.notNow', 'common.ok', 'common.settings',
  // IOS-SIGNAL (97acf88a) `loadFailRow` kurtarma tuşu
  'common.retry',
  // NotificationsSettingsView
  'General',
  'settings.notif.topic.system', 'settings.notif.topic.marketplace', 'settings.notif.topic.trade',
  'settings.notif.topic.marketing', 'settings.notif.topic.social',
  'settings.notif.push', 'settings.notif.pushHint', 'settings.notif.gameReminders',
  'settings.notif.streakReminder', 'settings.notif.streakReminderHint',
  'settings.notif.dailyReturn', 'settings.notif.dailyReturn.sub',
  'settings.notif.topics', 'settings.notif.saved',
  'notifications.primer.title', 'notifications.primer.body', 'notifications.primer.cta',
  'notifications.disabled.title', 'notifications.disabled.body',
  'notif.prefs.loadFailTitle', 'notif.prefs.saveFailTitle',
  // MarketingConsentSheet
  'consent.marketing.title', 'consent.marketing.body', 'consent.marketing.withdraw',
  'consent.marketing.accept', 'consent.marketing.saving',
  // GraphicsSettingsView + EffectQuality
  'settings.graphics.section.display', 'settings.graphics.section.preset', 'settings.graphics.section.effects',
  'settings.graphics.spec.refreshCeiling', 'settings.graphics.spec.nativePanel',
  'settings.graphics.frameRateLimit', 'settings.graphics.native', 'settings.graphics.renderScale',
  'settings.graphics.fps.native', 'settings.graphics.fps.60', 'settings.graphics.fps.30',
  'settings.graphics.scale.100', 'settings.graphics.scale.75', 'settings.graphics.scale.50',
  'settings.graphics.fpsCounter', 'settings.graphics.fpsCounter.detail',
  'settings.graphics.custom',
  'settings.graphics.chip.intensity', 'settings.graphics.chip.ambient', 'settings.graphics.chip.scale',
  'settings.graphics.ch.pops', 'settings.graphics.ch.flash', 'settings.graphics.ch.shake',
  'settings.graphics.ch.glow', 'settings.graphics.ch.slash', 'settings.graphics.ch.ambient',
  'settings.graphics.ch.celebrate',
  ...['pops', 'flash', 'shake', 'glow', 'slash', 'ambient', 'celebrations', 'motion']
    .flatMap(f => [`settings.graphics.fx.${f}`, `settings.graphics.fx.${f}.detail`]),
  'settings.graphics.intensity', 'settings.graphics.intensity.detail', 'settings.graphics.footer',
  ...PRESETLER.flatMap(p => [`settings.graphics.preset.${p}`, `settings.graphics.preset.sub.${p}`]),
  ...PRESETLER.flatMap(p => Array.from({ length: DOKUM[p] }, (_, i) => `settings.graphics.preset.d.${p}.${i + 1}`)),
  // UpdatePasswordView + PasswordPolicy
  'settings.password.current', 'settings.password.new', 'settings.password.confirm',
  'settings.password.title',
  'auth.password.mismatch', 'settings.password.tips.title', 'auth.password.tip.mix',
  'auth.password.tip.personalData', 'At least 8 characters.',
  'settings.password.success.title', 'settings.password.updated',
  'settings.password.fault.title', 'settings.password.fault.body', 'settings.password.fault.action.mail',
  'settings.password.reset.sent.title', 'settings.password.reset.failed.title',
  'settings.password.reset.failed.body',
  // UserStats + SealedRankEntry + ZeroLaw sesi
  'stats.careerPerformance', 'stats.careerBest', 'RANK', 'SCORE',
  'stats.sealed.title', 'stats.sealed.at', 'stats.sealed.pending',
  'stats.dailyBest', 'stats.weeklyBest', 'stats.monthlyBest', 'stats.noRecords',
  'stats.period.daily', 'stats.period.weekly', 'stats.period.monthly',
  'a11y.rank.has', 'a11y.rank.zero',
  // Android'de bağlı olmayan ayarın tek satır durumu (iOS'ta var olan söz; yeni metin doğmaz)
  'sk.caravan.official.eksik',
];

const oku = dil => {
  const yol = resolve(IOS, `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`);
  if (!existsSync(yol)) return null;
  const hepsi = {};
  for (const m of readFileSync(yol, 'utf8').matchAll(/^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    hepsi[m[1].replace(/\\"/g, '"')] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı, `tools/jest/cogulMetin.js`) — taşınan anahtar "yok" sayılmaz.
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
const sonuclar = {};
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
  sonuclar[dil] = sonuc;
}
// tools/dil-ustune.mjs (KARAR 69 kombo · 103 trade = işlem): iOS uygulayana dek üretici uygular. İki dil BİRLİKTE
// verilir: satır yalnız `tr` taşıyınca tek dilli çağrı öbür dilde "tabloda yok" derdi (Blok 272 eki 2).
for (const ileti of ustuneUygula('ayarlar', { en: sonuclar.en.tablo, tr: sonuclar.tr.tablo })) {
  console.error(ileti);
  kod = 1;
}
for (const dil of ['en', 'tr']) {
  const sonuc = sonuclar[dil];
  const hedef = resolve(BURASI, `${dil}.json`);
  const cikti = JSON.stringify(sonuc.tablo, null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 ${dil}.json iOS ile uyuşmuyor (yeniden üret: node ${'src/sk/ekranlar/ayarlar/dil/uret.mjs'})`);
      kod = 1;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef} (${Object.keys(sonuc.tablo).length} anahtar)`);
  }
}
if (DOGRULA && kod === 0) console.log(`🟢 ayarlar dili iOS ile aynı (${ANAHTARLAR.length} anahtar × 2 dil)`);
process.exit(kod);
