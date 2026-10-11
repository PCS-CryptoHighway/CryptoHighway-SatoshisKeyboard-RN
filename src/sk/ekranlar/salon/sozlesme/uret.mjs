#!/usr/bin/env node
/**
 * Oyun salonu SÖZLEŞME AYNASI (A-21) — Server + iOS kaynağından `ayna.json`.
 *
 * Salonun Android'de yeniden yazdığı her sabit (yargı pencereleri, bayrak adları,
 * yanıt alan adları, kimlik kodları/unvanları/renkleri, duruş metinleri, anahtar
 * adları) iki kaynağın KENDİ dosyasından okunur ve JSON'a dondurulur:
 *   · Server `origin/sk` — fightarena · showcase · cosmetics · tme · feature-flag kaydı
 *   · iOS    `origin/sk` — IdentitySet · FightStance · IdentityAppearanceSlot · ZeroLaw · renkler
 * `__tests__/sk-salon/sozlesme.test.ts` Android sabitlerini bu JSON'a karşı ölçer
 * (her koşuda); `--dogrula` JSON'u canlı kaynağa karşı ölçer (kaynak yoksa ⚪).
 *
 * İki depoya da YAZILMAZ: `git show <ref>:<yol>` ile okunur.
 * Kullanım: node src/sk/ekranlar/salon/sozlesme/uret.mjs [--server <dizin>] [--ios <dizin>] [--ref <ref>] [--dogrula]
 * Çıkış: 0 yeşil · 1 fark / ayrıştırılamayan alan · 2 ölçülemedi
 */
import kardesRef from '../../../../../tools/jest/kardesRef.js';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const BURASI = dirname(fileURLToPath(import.meta.url));
const KOK = resolve(BURASI, '..', '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = (ad, v) => (args.indexOf(ad) >= 0 ? args[args.indexOf(ad) + 1] : v);
// Kök + ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162); `--ref` ikisini birden ezer.
const KS = kardesRef.kardesKaynak('Server');
const KI = kardesRef.kardesKaynak('IOS');
const SERVER = resolve(arg('--server', KS.kok));
const IOS = resolve(arg('--ios', KI.kok));
const REF_SERVER = arg('--ref', KS.ref);
const REF_IOS = arg('--ref', KI.ref);
const DOGRULA = args.includes('--dogrula');
const HEDEF = resolve(BURASI, 'ayna.json');

const goster = (depo, yol) => {
  if (!existsSync(join(depo, '.git'))) return null;
  try {
    return execFileSync('git', ['-C', depo, 'show', `${depo === SERVER ? REF_SERVER : REF_IOS}:${yol}`], { encoding: 'utf8', maxBuffer: 64 << 20 });
  } catch {
    return null;
  }
};

const eksikler = [];
const zorunlu = (deger, ne) => {
  if (deger === undefined || deger === null || (Array.isArray(deger) && deger.length === 0)) eksikler.push(ne);
  return deger;
};
const sayi = (metin, ad) => {
  const m = new RegExp(`export const ${ad}\\s*=\\s*([\\d_]+)`).exec(metin ?? '');
  return zorunlu(m ? Number(m[1].replace(/_/g, '')) : undefined, ad);
};
const dize = (metin, ad) => {
  const m = new RegExp(`export const ${ad}\\s*=\\s*'([^']+)'`).exec(metin ?? '');
  return zorunlu(m?.[1], ad);
};
/** `export interface X { a: …; b?: …; /** … *\/ c: … }` → alan adları (yorumlar atılır, yalnız 2 boşluk girintili üst düzey). */
const arayuz = (metin, ad) => {
  const m = new RegExp(`export interface ${ad}\\s*\\{([\\s\\S]*?)\\n\\}`).exec(metin ?? '');
  if (!m) return zorunlu(undefined, `interface ${ad}`);
  const govde = m[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  return [...govde.matchAll(/^ {2}([a-zA-Z]+)\??:/gm)].map(x => x[1]);
};

// ── Server ──────────────────────────────────────────────────────────────
const srv = {
  sim: goster(SERVER, 'src/features/fightarena/kata.sim.ts'),
  servis: goster(SERVER, 'src/features/fightarena/fightarena.service.ts'),
  katalog: goster(SERVER, 'src/features/fightarena/kata.catalog.ts'),
  vitrinSema: goster(SERVER, 'src/features/showcase/showcase.schema.ts'),
  vitrinServis: goster(SERVER, 'src/features/showcase/showcase.service.ts'),
  kozmetik: goster(SERVER, 'src/features/user/cosmetic-purchase.service.ts'),
  bayraklar: goster(SERVER, 'src/features/configuration/feature-flag.service.ts'),
  tme: goster(SERVER, 'src/features/tme/tme.service.ts'),
  rota: goster(SERVER, 'src/features/fightarena/fightarena.route.ts'),
};
if (Object.values(srv).some(v => v === null)) {
  console.error(`⚪ ölçülemedi: Server ${SERVER} @ ${REF_SERVER} okunamadı (${Object.keys(srv).filter(k => srv[k] === null).join(', ')})`);
  process.exit(2);
}

const KAYITLI_BAYRAKLAR = [...srv.bayraklar.matchAll(/key:\s*'([A-Z0-9_]+)'/g)].map(m => m[1]);
const server = {
  yargi: {
    HIT_WINDOW_MS: sayi(srv.sim, 'HIT_WINDOW_MS'),
    PERFECT_WINDOW_MS: sayi(srv.sim, 'PERFECT_WINDOW_MS'),
    TAPE_TAIL_GRACE_MS: sayi(srv.sim, 'TAPE_TAIL_GRACE_MS'),
  },
  FIGHTARENA_FLAG: dize(srv.servis, 'FIGHTARENA_FLAG'),
  fiiller: zorunlu(/export type FightVerb\s*=\s*([^;]+);/.exec(srv.katalog)?.[1].match(/'([A-Z]+)'/g)?.map(s => s.slice(1, -1)), 'FightVerb'),
  kusaklar: zorunlu(/BAND_REWARD_GOLD[^=]*=\s*\{([^}]+)\}/.exec(srv.servis)?.[1].match(/([A-Z])\s*:/g)?.map(s => s[0]), 'BAND_REWARD_GOLD'),
  alanlar: {
    KataDefinition: arayuz(srv.katalog, 'KataDefinition'),
    FightArenaHomeKata: arayuz(srv.servis, 'FightArenaHomeKata'),
    FightArenaHomeResult: arayuz(srv.servis, 'FightArenaHomeResult'),
    FightArenaStartResult: arayuz(srv.servis, 'FightArenaStartResult'),
    FightArenaFinishResult: arayuz(srv.servis, 'FightArenaFinishResult'),
    FightUnlockedKata: arayuz(srv.servis, 'FightUnlockedKata'),
  },
  /** `router.post('/run/start' …) { const { kataId } = req.body }` — sırayla start, finish. */
  kosuGovdeleri: zorunlu(
    [...srv.rota.matchAll(/const \{([^}]+)\} = \(req\.body/g)].map(m => m[1].split(',').map(x => x.trim()).filter(Boolean)),
    'fightarena.route req.body',
  ),
  vitrinGovdesi: zorunlu(/body:\s*z\s*\.object\(\{([\s\S]*?)\}\)/.exec(srv.vitrinSema)?.[1].match(/([a-zA-Z]+)\s*:/g)?.map(s => s.replace(/\s*:$/, '')), 'showcaseRequestSchema.body'),
  vitrinYaniti: zorunlu(['badge', 'items'].filter(k => new RegExp(`\\b${k}:`).test(srv.vitrinServis)), 'getShowcase { badge, items }'),
  SHOWCASE_BASE_SLOTS: sayi(srv.kozmetik, 'SHOWCASE_BASE_SLOTS'),
  kozmetikMakbuzu: zorunlu(/export type CosmeticPurchaseResult\s*=\s*\{([^}]+)\}/.exec(srv.kozmetik)?.[1].match(/([a-zA-Z]+)\??:/g)?.map(s => s.replace(/\??:$/, '')), 'CosmeticPurchaseResult'),
  tmeEvi: zorunlu(['available', 'streakDays'].filter(k => new RegExp(`\\b${k}\\b`).test(srv.tme)), 'TmeHome available/streakDays'),
  bayraklar: Object.fromEntries(
    ['FIGHTARENA_ENABLED', 'CLASH_ENABLED', 'PHOTON_ENABLED', 'SK_LFK_ENABLED', 'SK_MERGE_FALL_ENABLED', 'SK_ARENA_ENABLED', 'SK_BTC_FALL_ENABLED'].map(k => [
      k,
      KAYITLI_BAYRAKLAR.includes(k),
    ]),
  ),
};

// ── iOS ─────────────────────────────────────────────────────────────────
const ios = {
  set: goster(IOS, 'CryptoHighway/Components/Identity/SetCompletionHost.swift'),
  renk: goster(IOS, 'CryptoHighway/Extensions&Enums/KimlikRenkleri.swift'),
  renkler: goster(IOS, 'CryptoHighway/Extensions&Enums/Color.swift'),
  durus: goster(IOS, 'CryptoHighway/View/Main/Games/FightArena/FightStance.swift'),
  yuva: goster(IOS, 'CryptoHighway/Components/Identity/IdentityAppearanceSlot.swift'),
  merdiven: goster(IOS, 'CryptoHighway/Components/Identity/IdentityLadderRail.swift'),
  ray: goster(IOS, 'CryptoHighway/NewComponents/Common/WornStateRail.swift'),
  sifir: goster(IOS, 'CryptoHighway/Extensions&Enums/ZeroLaw.swift'),
  oda: goster(IOS, 'CryptoHighway/View/Main/Identity/DojoHomeView.swift'),
  // RN Blok 179 ← iOS 171: Fight Arena ekranları metni tablodan okur (`AppLocale.t`).
  bout: goster(IOS, 'CryptoHighway/View/Main/Games/FightArena/FightBoutView.swift'),
  durusOdasi: goster(IOS, 'CryptoHighway/View/Main/Games/FightArena/StanceChamberView.swift'),
  kapi: goster(IOS, 'CryptoHighway/View/Main/Games/FightArena/DojoGateView.swift'),
  enTablo: goster(IOS, 'CryptoHighway/Localization/en.lproj/Localizable.strings'),
};
// iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı) — taşınan anahtar "yok" sayılmaz; yoksa boş.
const enCogul = goster(IOS, cogulMetin.cogulYolu('CryptoHighway/Localization/en.lproj/Localizable.strings')) ?? '';
if (Object.values(ios).some(v => v === null)) {
  console.error(`⚪ ölçülemedi: iOS ${IOS} @ ${REF_IOS} okunamadı (${Object.keys(ios).filter(k => ios[k] === null).join(', ')})`);
  process.exit(2);
}

/** iOS EN `Localizable.strings` (iOS 171: `styleSignature` `AppLocale.t("anahtar")` döndürür → EN değeri). */
const iosEn = Object.fromEntries(
  [...(ios.enTablo ?? '').matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)].map(m => [m[1], m[2].replace(/\\"/g, '"')]),
);
Object.assign(iosEn, cogulMetin.cogulMetinleri(enCogul));
/**
 * `var ad: T { switch self { case .a: return "x" … } }` → { a: "x" } (yalnız ilk eşleşen blok).
 * iOS 171 şekli `case .a: return AppLocale.t("k")` → EN tablodaki değer (`anahtarlar: true` → { a: "k" });
 * tabloda yoksa değer eksik sayılır (iddia gevşemez: ya düz dize ya çözülen anahtar).
 */
const anahtarli = (metin, ozellik, { anahtarlar = false } = {}) => {
  const bas = new RegExp(`var ${ozellik}:[^{]*\\{\\s*switch self \\{([\\s\\S]*?)\\n\\s{4}\\}`).exec(metin);
  if (!bas) return zorunlu(undefined, ozellik);
  const sonuc = {};
  if (!anahtarlar) for (const m of bas[1].matchAll(/case \.([a-z]+):\s*return "((?:[^"\\]|\\.)*)"/g)) sonuc[m[1]] = m[2].replace(/\\"/g, '"');
  for (const m of bas[1].matchAll(/case \.([a-z]+):\s*return AppLocale\.t\("([\w.]+)"\)/g)) {
    if (anahtarlar) sonuc[m[1]] = m[2];
    else if (m[2] in iosEn) sonuc[m[1]] = iosEn[m[2]];
    else return zorunlu(undefined, `${ozellik} (${m[2]} iOS EN tabloda yok)`);
  }
  if (!anahtarlar) for (const m of bas[1].matchAll(/case \.([a-z]+):\s*return\s*\[([\s\S]*?)\]/g)) sonuc[m[1]] = m[2].match(/"([A-Z_]+)"/g).map(s => s.slice(1, -1));
  return zorunlu(Object.keys(sonuc).length ? sonuc : undefined, ozellik);
};
const statikSayi = (metin, ad) => zorunlu(Number(new RegExp(`static let ${ad}\\s*=\\s*(\\d+)`).exec(metin)?.[1] ?? NaN) || undefined, ad);
/**
 * ZeroLaw durum sözü (iOS dil-rol 2026-10-07, KARAR 58 b · 61 a): eski biçim
 * `static let X = "EN"` (tek dil, TR = EN) ya da yeni `static var X: String { dil("EN", "TR") }`.
 */
const durumSozu = (metin, ad) => {
  const iki = new RegExp(`static var ${ad}: String \\{ dil\\("([^"]+)", "([^"]+)"\\) \\}`).exec(metin ?? '');
  if (iki) return { en: iki[1], tr: iki[2] };
  const tek = new RegExp(`static let ${ad}\\s*=\\s*"([^"]+)"`).exec(metin ?? '')?.[1];
  return zorunlu(tek ? { en: tek, tr: tek } : undefined, ad);
};
const statikDize = (metin, ad) => zorunlu(new RegExp(`static let ${ad}\\s*=\\s*"([^"]+)"`).exec(metin)?.[1], ad);
const renkHex = ad => zorunlu(new RegExp(`static let ${ad}\\s*=\\s*Color\\(hex:\\s*"([0-9A-Fa-f]{6})"\\)`).exec(ios.renkler)?.[1], ad);

const iosAyna = {
  hatKodlari: anahtarli(ios.set, 'codes'),
  hatUnvani: anahtarli(ios.set, 'title'),
  hatDoktrini: anahtarli(ios.set, 'doctrineLine'),
  hatRengi: {
    bushido: statikDize(ios.renk, 'bushido'),
    tempest: statikDize(ios.renk, 'tempest'),
    tetsu: statikDize(ios.renk, 'tetsu'),
  },
  hatDunyasi: anahtarli(ios.ray, 'dunyaAdi'),
  hatDunyaCumlesi: anahtarli(ios.ray, 'dunyaCumlesiAnahtari'),
  durusAdi: anahtarli(ios.durus, 'title'),
  durusDoktrini: anahtarli(ios.durus, 'doctrine'),
  durusImzasi: anahtarli(ios.durus, 'styleSignature'),
  durusImzasiAnahtari: anahtarli(ios.durus, 'styleSignature', { anahtarlar: true }),
  dovusAnahtarlari: zorunlu(
    [...new Set([ios.durus, ios.bout, ios.durusOdasi, ios.kapi].flatMap(m => [...m.matchAll(/AppLocale\.t\("([\w.]+)"\)/g)].map(x => x[1])))].sort(),
    'Fight Arena AppLocale.t',
  ),
  durusAnahtari: statikDize(ios.durus, 'storageKey'),
  yargi: { hitWindowMs: statikSayi(ios.durus, 'hitWindowMs'), perfectWindowMs: statikSayi(ios.durus, 'perfectWindowMs') },
  acikEsik: statikSayi(ios.yuva, 'acikEsik'),
  ustaEsik: statikSayi(ios.yuva, 'ustaEsik'),
  kusanmaAnahtarlari: {
    secim: statikDize(ios.yuva, 'secimAnahtari'),
    acikHatlar: statikDize(ios.yuva, 'acikHatlarAnahtari'),
    yururluk: statikDize(ios.yuva, 'yururlukAnahtari'),
    otomatik: statikDize(ios.yuva, 'otomatikAnahtari'),
  },
  merdivenMantrasi: statikDize(ios.merdiven, 'mantra'),
  sifir: { notYet: durumSozu(ios.sifir, 'notYet'), unmarked: durumSozu(ios.sifir, 'unmarked') },
  torenGunuAnahtari: zorunlu(/@AppStorage\("(ritual\.[a-zA-Z]+)"\)/.exec(ios.oda)?.[1], 'ritual.envelopeDay'),
  renkler: { celikNotr: renkHex('celikNotr'), celikKoyu: renkHex('celikKoyu'), bandYesili: renkHex('bandYesili'), fiilMenekse: renkHex('fiilMenekse') },
};

if (eksikler.length) {
  console.error(`🔴 ayrıştırılamadı (kaynak şekli değişti?): ${eksikler.join(', ')}`);
  process.exit(1);
}

const cikti = JSON.stringify({ kaynak: { kural: `tools/jest/kardesRef.js (filo env; varsayılan ../Server · ../IOS @ ${kardesRef.VARSAYILAN_REF})` }, server, ios: iosAyna }, null, 2) + '\n';
if (DOGRULA) {
  if ((existsSync(HEDEF) ? readFileSync(HEDEF, 'utf8') : '') !== cikti) {
    console.error(`🔴 ayna.json Server @ ${REF_SERVER} / iOS @ ${REF_IOS} ile uyuşmuyor — yeniden üret: node ${fileURLToPath(import.meta.url)}`);
    process.exit(1);
  }
  console.log(`🟢 salon sözleşme aynası Server @ ${REF_SERVER} + iOS @ ${REF_IOS} ile aynı`);
} else {
  writeFileSync(HEDEF, cikti);
  console.log(`yazıldı: ${HEDEF}`);
}
