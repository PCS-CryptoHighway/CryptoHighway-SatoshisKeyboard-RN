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
 *                        + `Localizable.stringsdict` / `Tally.stringsdict` çoğulları (düzlenmiş)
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
import kardesRef from '../../../../../tools/jest/kardesRef.js';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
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
// Varsayılan kök/ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162; nöbetlerle aynı kural).
const KARDES = kardesRef.kardesKaynak('IOS');
const IOS = resolve(RN_KOK, arg('--ios', KARDES.kok));
const REF = arg('--ref', KARDES.ref);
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
  // Blok 144 — Activity kahraman kartı (iOS `CharacterHeroCard`): rütbe · unvan sicili · anıt · loadout.
  'hero.',
  'chronicle.',
  'activity.hero.',
  'identity.loadout.',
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
  // Blok 144 — kahraman kartı: anıtın FIRST MARKS mührü + okunmamış seri pilinin sesi.
  'etiket.new',
  'sk.m3.durum.soruluyor',
  // Blok 147 — Activity TRUE MIND kartı (iOS `TrueMindCard` + `TrueMind.voiceLine`).
  'tme.floor.title',
  'tme.floor.body',
  'tme.day.toGo',
  'tme.day.open',
  'tme.base.line',
  'tme.voice.league',
  'tme.voice.slipping',
  'tme.voice.score',
  'tme.voice.toGo',
  'tme.voice.dayOpen',
  'tme.voice.debt',
  'tme.voice.noDebt',
  'tme.voice.closes',
  // Blok 147 — Activity EQUIPMENT (iOS `ActivitySectionLabel` · `LFAEquipmentSection` ·
  // `LFABadgeSection` · `BadgeStatus.BadgePassive.displayLabel` · `LFAGoldBonusu.satir`).
  'activity.section.equipment',
  'SEALED',
  'lfa.equipment.complete',
  'activity.badge.setBonus',
  'activity.badge.equip3',
  'activity.badge.incomplete',
  'lfa.passive.state.active',
  'lfa.passive.state.asleep',
  'lfa.passive.level',
  'lfa.passive.asleep.line',
  'lfa.passive.badgeRule',
  'lfa.gold.bonusLine',
  'stat.APS_MASTER',
  'stat.OMEGATSU_MASTER',
  'stat.FIRE_MASTER',
  'stat.ATACK_MASTER',
  'stat.ULTIMATE_MASTER', // `LFAGame.pasifAdi` geri düşüşü (pasif eşyanın adı listede yoksa)
  // Blok 158 — Activity EXTRAS (iOS `OrderPresenceCard` · `DailyChallengeActivityCard` · `GameModulesCard`).
  // (`daily.card.title/body` iOS'ta yalnız `challenge == nil` yedeği; kart o hâlde çizilmez → ölü dal, alınmadı.)
  'orders.youAre',
  'etiket.enter',
  'activity.gameModules',
  'activity.gameModules.sub',
  // Blok 164b ← iOS 163: kartların sabit EN sözleri tabloya taşındı.
  'orders.presence.line',
  'orders.presence.line.solo',
  'orders.presence.mine',
  'orders.presence.mine.zero',
  'purchase.orders.people.bushido',
  'purchase.orders.people.tempest',
  'purchase.orders.people.tetsu',
  'purchase.orders.people.none',
  'activity.gameModules.live',
  'daily.card.syncing',
];
/**
 * TR değeri proje ad taramasının (CLAUDE.md §6) sözcüklerinden biriyle aynı Türkçe
 * ortak sözcüğü taşıyan anahtarlar (Blok 147): TR tabloya YAZILMAZ (commit kuralı),
 * `ham()` EN'e düşer. Nöbet `truemind_ekipman` iOS TR değerinin sha256'sını tutar.
 */
export const AD_CAKISMASI_TR = ['tme.voice.score'];
/**
 * iOS `Localizable.stringsdict` çoğulları (Blok 144, kahraman kartı). RN tablosunda
 * `anahtar#one` · `anahtar#other` olarak DÜZLENİR: değişken jetonu (`%1$#@relics@`)
 * kategorinin iç metniyle değişir, içteki `%d` jetonun konumunu alır (`%1$d`).
 * Seçim `dil.ts` `cogul()`: n === 1 → one, gerisi other (EN ve TR CLDR kuralı).
 */
// Blok 164b ← iOS 156: kahraman kartı `a11y.relics.owned`ı `AppLocale.plural` ile okur (jeton `%2$#@r@`).
export const COGULLAR = ['relic.bridge', 'hero.streak.unit', 'a11y.relics.owned'];
/**
 * iOS `Tally.stringsdict` çoğulları (Blok 157 ← iOS 143, KARAR 87 e): Tally özetinin
 * bekleyen nişan parçası. Aynı düzleme (`anahtar#one` · `#other`); TR tek biçim (`other`).
 */
export const TALLY_COGULLAR = ['tally.a11y.pending'];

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

/** Asgari plist okuyucu: yalnız `<dict>` · `<key>` · `<string>` (stringsdict'in kullandığı). */
export const plistCoz = metin => {
  const jetonlar = [...metin.matchAll(/<(\/?)(dict|key|string)>|<string\/>/g)];
  let i = 0;
  const kacis = x => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  const icerik = j => kacis(metin.slice(j.index + j[0].length, jetonlar[i].index));
  const deger = () => {
    const j = jetonlar[i++];
    if (j[0] === '<string/>') return '';
    if (j[2] === 'string') {
      const v = icerik(j);
      i++; // </string>
      return v;
    }
    if (j[2] !== 'dict') throw new Error(`plist: beklenmeyen ${j[0]}`);
    const d = {};
    while (jetonlar[i] && !(jetonlar[i][1] === '/' && jetonlar[i][2] === 'dict')) {
      const k = jetonlar[i++];
      if (k[2] !== 'key') throw new Error(`plist: anahtar yok (${k[0]})`);
      const ad = icerik(k);
      i++; // </key>
      d[ad] = deger();
    }
    i++; // </dict>
    return d;
  };
  while (jetonlar[i] && jetonlar[i][2] !== 'dict') i++;
  return deger();
};

/** stringsdict girdisi → `{ one, other }` (iOS `String.localizedStringWithFormat` ile aynı metin). */
export const cogulDuzle = girdi => {
  const bicim = girdi.NSStringLocalizedFormatKey;
  const m = bicim.match(/%(?:(\d+)\$)?#@(\w+)@/);
  if (!m) throw new Error(`stringsdict: değişken jetonu yok (${bicim})`);
  const kurallar = girdi[m[2]];
  const sonuc = {};
  for (const kat of ['one', 'other']) {
    let ic = kurallar[kat] ?? kurallar.other;
    if (m[1]) ic = ic.replaceAll('%d', `%${m[1]}$d`);
    sonuc[kat] = bicim.slice(0, m.index) + ic + bicim.slice(m.index + m[0].length);
  }
  return sonuc;
};

const sirala = t => Object.fromEntries(Object.entries(t).sort(([a], [b]) => a.localeCompare(b)));

export const dilUret = dil => {
  const lokal = stringsCoz(goster(`CryptoHighway/Localization/${dil}.lproj/Localizable.strings`).toString('utf8'));
  const tally = stringsCoz(goster(`CryptoHighway/Localization/${dil}.lproj/Tally.strings`).toString('utf8'));
  const cikti = {};
  for (const [k, v] of Object.entries(lokal)) {
    if (dil === 'tr' && AD_CAKISMASI_TR.includes(k)) continue;
    if (ONEKLER.some(o => k.startsWith(o)) || ANAHTARLAR.includes(k)) cikti[k] = v;
  }
  for (const [k, v] of Object.entries(tally)) {
    if (k.startsWith('tally.')) cikti[k] = v;
  }
  const lokalSozlukMetni = goster(`CryptoHighway/Localization/${dil}.lproj/Localizable.stringsdict`).toString('utf8');
  const tallySozlukMetni = goster(`CryptoHighway/Localization/${dil}.lproj/Tally.stringsdict`).toString('utf8');
  // iOS 156: çoğul şablonlar `.stringsdict`te — `other` açılımı düz metin olarak (`tools/jest/cogulMetin.js`),
  // taşınan anahtar "yok" sayılmaz. Bu üretecin `#one/#other` diye düzlediği çoğullar düz kopya olarak girmez.
  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(lokalSozlukMetni, { haric: COGULLAR }))) {
    if (dil === 'tr' && AD_CAKISMASI_TR.includes(k)) continue;
    if (ONEKLER.some(o => k.startsWith(o)) || ANAHTARLAR.includes(k)) cikti[k] = v;
  }
  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(tallySozlukMetni, { haric: TALLY_COGULLAR }))) {
    if (k.startsWith('tally.')) cikti[k] = v;
  }
  const sozluk = plistCoz(lokalSozlukMetni);
  const tallySozluk = plistCoz(tallySozlukMetni);
  for (const [kaynak, liste] of [[sozluk, COGULLAR], [tallySozluk, TALLY_COGULLAR]]) {
    for (const k of liste) {
      if (!kaynak[k]) throw new Error(`stringsdict ${dil}: ${k} yok`);
      const d = cogulDuzle(kaynak[k]);
      cikti[`${k}#one`] = d.one;
      cikti[`${k}#other`] = d.other;
    }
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
