#!/usr/bin/env node
/**
 * İLERLEME dilimi (A-18) — iOS'tan DİL tablosu + seri ROZETLERİ (salt okunur).
 *
 * Kaynak iOS reposudur ve ÇALIŞMA AĞACINA DOKUNULMAZ: her dosya
 * `git -C <ios> show <ref>:<yol>` ile okunur (varsayılan `origin/sk`). A-10'un
 * `tools/sk-kabuk/dil-cikar.mjs` deseni; fark: ortak JSON'a değil dilimin kendi
 * klasörüne yazar (ANDROID-PARITE §2 "Metin").
 *
 *   dil/{en,tr}.json   ← `Localizable.strings` (aşağıdaki önek/anahtarlar)
 *                        + `Tally.strings` (THE TALLY'nin kendi tablosu)
 *   varlik/seri-t{1..7}.png ← `StreakBadgeT{n}.imageset/*.svg` içine GÖMÜLÜ
 *                        PNG'nin baytları (SVG yalnız bir desen sarmalayıcısı;
 *                        yeni sanat yok, çizim iOS'unkinin kendisi)
 *   kaynak/kaynak.json ← hangi ref/commit'ten üretildiği
 *
 * Kullanım:
 *   node src/sk/ekranlar/ilerleme/kaynak/cikar.mjs [--ios <yol>] [--ref <ref>] [--dogrula]
 *   (varsayılan `SK_IOS_KOK` · `SK_IOS_REF`, yoksa ../IOS @ origin/sk — Blok 138: tablo iOS 132
 *   61efb4c0'dan; iOS 132 `sk`ye birleşene dek env'siz koşu 🔴 = BIRLESIM önkoşulu)
 * Çıkış: 0 🟢 · 1 🔴 (fark) · 2 ⚪ ölçülemedi (iOS reposu yok)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const DILIM = resolve(BURASI, '..');
const RN_KOK = resolve(DILIM, '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = (ad, vars) => {
  const i = args.indexOf(ad);
  return i >= 0 ? args[i + 1] : vars;
};
// Varsayılan kök/ref filo env'inden (nöbetlerle aynı: `SK_IOS_KOK` · `SK_IOS_REF`); yoksa ../IOS @ origin/sk.
const IOS = resolve(RN_KOK, arg('--ios', process.env.SK_IOS_KOK || resolve(RN_KOK, '..', 'IOS')));
const REF = arg('--ref', process.env.SK_IOS_REF || 'origin/sk');
const DOGRULA = args.includes('--dogrula');

/** Dört ekranın + ortak parçalarının okuduğu `Localizable.strings` önekleri. */
export const ONEKLER = [
  'streak.', // Streak Hub + eğitim sayfası (streak.tut.*)
  'road.break.', // THE ROAD kırılma kartı
  'road.ceremony.', // THE ROAD basamak töreni
  'daily.ch.', // Daily Challenge
  'daily.op.',
  'daily.claim.', // claim töreni
  'ach.', // başarım kataloğu (22 × ad+açıklama) + ızgara
  'rewards.', // Rewards
  'lfa.mode.', // LFA mod kartı + seçici
];
/** Önekle gelmeyen tek tek anahtarlar. */
export const ANAHTARLAR = [
  'lfa.pair.selectMode',
  'page.dailyChallenge',
  'page.achievements',
  'page.rewards',
  'chrome.dailyChallenge',
  'chrome.achievements',
  'empty.cta.openLFA',
  'a11y.days.has',
  'a11y.days.zero',
  'a11y.count.has',
  'a11y.count.zero',
  'a11y.record.has',
  'a11y.record.zero',
  'a11y.measure.has',
  'a11y.measure.zero',
  'a11y.masteryTitle',
  'a11y.noun.dayStreak',
  'a11y.noun.dayStreak.count', // ölçü ("5 günlük Streak"); ad sıfır cümlesinde (KARAR 60 + 64 a)
  'a11y.noun.chains',
  'a11y.noun.peakEffort',
  'a11y.noun.longestStreak',
  'a11y.noun.plays',
  'a11y.noun.achievementsUnlocked',
  // iOS Blok 132 — ilerleme sayaçlarının TalkBack/VoiceOver sözü ("N of M"; TR kesir sayı eki kapıdan).
  'a11y.chains.of',
  'a11y.chains.zero',
  'a11y.quests.claimed',
  'a11y.quests.zero',
  'a11y.relics.owned',
  'a11y.relics.zero',
  'a11y.target.of',
  'a11y.target.zero',
];

const iosVarMi = () => existsSync(resolve(IOS, '.git'));

const goster = yol =>
  execFileSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], { maxBuffer: 64 * 1024 * 1024 });

const stringsCoz = metin => {
  const tablo = {};
  for (const m of metin.matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    tablo[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
  }
  return tablo;
};

const sirala = t => Object.fromEntries(Object.entries(t).sort(([a], [b]) => a.localeCompare(b)));

export const dilUret = dil => {
  const lokal = stringsCoz(goster(`CryptoHighway/Localization/${dil}.lproj/Localizable.strings`).toString('utf8'));
  const tally = stringsCoz(goster(`CryptoHighway/Localization/${dil}.lproj/Tally.strings`).toString('utf8'));
  const cikti = {};
  for (const [k, v] of Object.entries(lokal)) {
    if (ONEKLER.some(o => k.startsWith(o)) || ANAHTARLAR.includes(k)) cikti[k] = v;
  }
  for (const [k, v] of Object.entries(tally)) {
    if (k.startsWith('tally.')) cikti[k] = v;
  }
  return sirala(cikti);
};

/** `StreakBadgeT{n}` SVG'sinin gömülü PNG'si (data URI) → bayt. */
export const rozetUret = n => {
  const klasor = `CryptoHighway/Assets.xcassets/StreakBadgeT${n}.imageset`;
  const liste = execFileSync('git', ['-C', IOS, 'ls-tree', '--name-only', `${REF}:${klasor}`]).toString('utf8');
  const svgAdi = liste.split('\n').find(s => s.endsWith('.svg'));
  if (!svgAdi) throw new Error(`T${n}: SVG yok`);
  const svg = goster(`${klasor}/${svgAdi}`).toString('utf8');
  const m = svg.match(/data:image\/png;base64,([A-Za-z0-9+/=\s]+)"/);
  if (!m) throw new Error(`T${n}: gömülü PNG yok`);
  return { svgAdi, png: Buffer.from(m[1].replace(/\s/g, ''), 'base64') };
};

const ozet = b => createHash('sha256').update(b).digest('hex');

const main = () => {
  if (!iosVarMi()) {
    console.error(`⚪ ölçülemedi: iOS reposu yok (${IOS})`);
    process.exit(2);
  }
  let commit;
  try {
    commit = execFileSync('git', ['-C', IOS, 'rev-parse', '--short=8', REF]).toString('utf8').trim();
  } catch {
    console.error(`⚪ ölçülemedi: ${REF} çözülemedi`);
    process.exit(2);
  }
  let fark = 0;
  const yaz = (hedef, icerik) => {
    if (DOGRULA) {
      const var_ = existsSync(hedef) ? readFileSync(hedef) : Buffer.alloc(0);
      if (!var_.equals(Buffer.isBuffer(icerik) ? icerik : Buffer.from(icerik))) {
        console.error(`🔴 iOS ${REF} (${commit}) ile uyuşmuyor: ${hedef}`);
        fark++;
      }
      return;
    }
    mkdirSync(dirname(hedef), { recursive: true });
    writeFileSync(hedef, icerik);
  };

  const sayim = {};
  const tablolar = { en: dilUret('en'), tr: dilUret('tr') };
  // iOS'tan önce uygulanan KARAR 64/65 satırları (tools/dil-ustune.mjs) — kendiliğinden kapanır.
  for (const ileti of ustuneUygula('ilerleme', tablolar)) {
    console.error(ileti);
    fark++;
  }
  for (const dil of ['en', 'tr']) {
    const tablo = tablolar[dil];
    sayim[dil] = Object.keys(tablo).length;
    yaz(resolve(DILIM, `dil/${dil}.json`), JSON.stringify(tablo, null, 2) + '\n');
  }
  const rozetler = {};
  for (let n = 1; n <= 7; n++) {
    const { svgAdi, png } = rozetUret(n);
    rozetler[`T${n}`] = { svg: svgAdi, sha256: ozet(png), bayt: png.length };
    yaz(resolve(DILIM, `varlik/seri-t${n}.png`), png);
  }
  if (!DOGRULA) {
    const kaynak = { ios: { ref: REF, commit }, dil: sayim, rozetler };
    writeFileSync(resolve(BURASI, 'kaynak.json'), JSON.stringify(kaynak, null, 2) + '\n');
    console.log(`yazıldı: dil en ${sayim.en} · tr ${sayim.tr} anahtar · 7 rozet · iOS ${REF} @ ${commit}`);
    return;
  }
  if (fark) process.exit(1);
  console.log(`🟢 dil + 7 rozet iOS ${REF} @ ${commit} ile birebir`);
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
