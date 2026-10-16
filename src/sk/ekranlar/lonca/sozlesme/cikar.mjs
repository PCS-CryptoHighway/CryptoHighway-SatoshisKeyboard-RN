#!/usr/bin/env node
/**
 * LONCA SÖZLEŞMESİ — iOS + Server → JSON (A-20, 2026-10-01).
 *
 * Order Hub ve Clash ekranlarının Android eşi üç şeyi KENDİSİ yazmaz, okur:
 *   · METİN  — iOS `Localizable.strings` (EN/TR) → `../dil/{en,tr}.json`
 *              (yalnız bu dilimin önekleri; ortak JSON'a yazılmaz — ANDROID-PARITE §2)
 *   · RENK   — iOS `KimlikRenkleri.swift` (doktrin aksanları) + asset kataloğundaki
 *              sabit renkler (`color-primary2`, `color-error`, `color-text-muted-dark2`)
 *              + `Color.swift` sabitleri (`zeminBosluk`, `deepNavy`)
 *              → `renkler.json`. Bunlar iOS'ta da TEMAYA BAĞLI DEĞİL (kimlik ve
 *              Classic varlık renkleri); temalı roller `useTema()`dan gelir.
 *   · ŞEKİL  — Server'ın döndüğü alan adları (`clash.service.ts` · `clash.matchmaking.ts` ·
 *              `clash.engine.ts` · `clash.socket.ts` · `orders.service.ts` ·
 *              `orders.salute.service.ts`) → `server-sekil.json`. Jest
 *              (`__tests__/sozlesme.test.ts`) RN tiplerinin alan listeleriyle karşılaştırır.
 *
 * Kaynaklar SALT OKUNUR. Kullanım (RN kökünden):
 *   node src/sk/ekranlar/lonca/sozlesme/cikar.mjs [--ios <IOS kökü>] [--server <Server kökü>] [--kaynak "<not>"] [--dogrula]
 *   --dogrula: yazmaz, mevcut JSON'larla karşılaştırır; fark → çıkış 1.
 * Kaynak yoksa çıkış 2 ("ölçülemedi"): uydurma sözleşme yazılmaz.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';
import { iosKoku } from '../../../../../tools/iosKok.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const KOK = resolve(BURASI, '..', '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = ad => {
  const i = args.indexOf(ad);
  return i >= 0 ? args[i + 1] : undefined;
};
// `SK_AYNA_SERVER` (öteki üreticilerle aynı ad): kaynak dal `sk`ye inmeden o worktree'ye eşitlenir.
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = iosKoku(args);
const SERVER = resolve(arg('--server') ?? (process.env.SK_AYNA_SERVER || resolve(KOK, '..', 'Server')));
const DOGRULA = args.includes('--dogrula');

const oku = yol => {
  if (!existsSync(yol)) {
    console.error(`⚪ ölçülemedi: ${yol} yok`);
    process.exit(2);
  }
  return readFileSync(yol, 'utf8');
};
const dur = mesaj => {
  console.error(`🔴 ayrıştırılamadı: ${mesaj}`);
  process.exit(1);
};

// ── METİN ────────────────────────────────────────────────────────────────

/**
 * Bu dilimin iOS'ta okuduğu anahtarlar. Önek listesi `OrderHubView` +
 * `ClashLobbyView` + `ClashMatchView`in `AppLocale.t` çağrılarından ölçüldü;
 * tekil anahtarlar başka ailedendir ama bu ekranlarda çizilir.
 */
const ONEKLER = ['clash.', 'orders.', 'orderhub.', 'orderHub.'];
const TEKILLER = [
  'page.orders',
  'equip.empty.cta',
  'a11y.noun.contributionPoints',
  // Blok 209 ← iOS 163 `OrdersViewModel.convergenceReminderOverride`: Convergence sözünün halk adı.
  'purchase.orders.people.bushido',
  'purchase.orders.people.tempest',
  'purchase.orders.people.tetsu',
  'purchase.orders.people.none',
];
/**
 * iOS 150'den beri `.stringsdict`te olan (taşınmamış) `orderhub.*` çoğulları: RN lonca yüzeyi
 * bunları okumuyor, tablo hiç taşımadı (Blok 164a ölçümü) — düz `other` kopyası tabloya girmez.
 * Tekil/çoğul biçimiyle eklenmeleri ayrı dilim (DURUM Blok 164 "Ayrı dilim önerisi").
 */
const LONCA_COGUL_HARIC = ['orderhub.crestHall.won', 'orderhub.home.crests', 'orderhub.salutes.left', 'orderhub.witnessed'];

const dilOku = dil => {
  const yol = resolve(IOS, `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`);
  const metin = oku(yol);
  const tablo = {};
  for (const m of metin.matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (ONEKLER.some(o => m[1].startsWith(o)) || TEKILLER.includes(m[1])) {
      tablo[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
    }
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı, `tools/jest/cogulMetin.js`) — taşınan anahtar "yok" sayılmaz.
  const sozluk = cogulMetin.cogulYolu(yol);
  for (const [k, v] of Object.entries(cogulMetin.cogulMetinleri(existsSync(sozluk) ? readFileSync(sozluk) : '', { haric: LONCA_COGUL_HARIC }))) {
    if (ONEKLER.some(o => k.startsWith(o)) || TEKILLER.includes(k)) tablo[k] = v;
  }
  return Object.fromEntries(Object.entries(tablo).sort(([a], [b]) => a.localeCompare(b)));
};

// ── RENK ─────────────────────────────────────────────────────────────────

const kimlikRenkleri = () => {
  const metin = oku(resolve(IOS, 'CryptoHighway/Extensions&Enums/KimlikRenkleri.swift'));
  const r = {};
  for (const ad of ['bushido', 'tempest', 'tetsu']) {
    const m = metin.match(new RegExp(`static let ${ad}\\s*=\\s*"([0-9A-Fa-f]{6})"`));
    if (!m) dur(`KimlikRenkleri.${ad}`);
    r[ad] = m[1].toUpperCase();
  }
  return r;
};

/** Asset kataloğu rengi → "RRGGBB" (+ alfa 1 değilse "RRGGBBAA" yazılmaz: ölçülür). */
const assetRengi = ad => {
  const json = JSON.parse(oku(resolve(IOS, `CryptoHighway/Assets.xcassets/Colors/${ad}.colorset/Contents.json`)));
  const evrensel = json.colors.find(c => !c.appearances);
  const k = evrensel?.color?.components;
  if (!k) dur(`${ad}: evrensel renk yok`);
  const kanal = v => {
    const s = String(v).trim();
    const n = s.startsWith('0x') ? parseInt(s, 16) : Math.round(parseFloat(s) * (s.includes('.') ? 255 : 1));
    if (!Number.isFinite(n) || n < 0 || n > 255) dur(`${ad}: kanal ${s}`);
    return n.toString(16).padStart(2, '0').toUpperCase();
  };
  if (Number(k.alpha) !== 1) dur(`${ad}: alfa ${k.alpha} (beklenen 1)`);
  return kanal(k.red) + kanal(k.green) + kanal(k.blue);
};

/** `Color.swift`teki sabit `static let ad = Color(hex: "RRGGBB")`. */
const swiftSabitRengi = ad => {
  const metin = oku(resolve(IOS, 'CryptoHighway/Extensions&Enums/Color.swift'));
  const m = metin.match(new RegExp(`static let ${ad}\\s*=\\s*Color\\(hex:\\s*"([0-9A-Fa-f]{6})"\\)`));
  if (!m) dur(`Color.${ad}`);
  return m[1].toUpperCase();
};

// ── ŞEKİL (Server) ───────────────────────────────────────────────────────

const sunucu = yol => oku(resolve(SERVER, yol));

/** `{ … }` gövdesinin derinlik-1 alan adları (`ad:` / `ad?:`). */
const govdeAlanlari = (metin, baslangic, bag) => {
  const i = metin.indexOf(baslangic);
  if (i < 0) dur(`${bag}: "${baslangic}" yok`);
  let j = metin.indexOf('{', i);
  let derinlik = 0;
  let govde = '';
  for (; j < metin.length; j++) {
    const c = metin[j];
    if (c === '{') derinlik++;
    if (c === '}') derinlik--;
    if (derinlik === 0) break;
    govde += c;
  }
  // Yorumlar atılır; iç içe `{…}`/`<…>`/`(…)` atlanır; derinlik-1'de `;` `,` ve
  // satır sonu alan ayırıcıdır (tek satırlık `{ a: x; b: y }` de sayılır).
  const temiz = govde.slice(1).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const alanlar = [];
  let d = 0;
  let parca = '';
  const bitir = () => {
    const m = parca.match(/^\s*([A-Za-z_]\w*)\??\s*:/);
    if (m) alanlar.push(m[1]);
    parca = '';
  };
  for (const c of temiz) {
    if ('{<(['.includes(c)) d++;
    if ('}>)]'.includes(c)) d--;
    if (d === 0 && (c === ';' || c === ',' || c === '\n')) bitir();
    else if (d === 0) parca += c;
  }
  bitir();
  if (!alanlar.length) dur(`${bag}: alan yok`);
  return alanlar;
};

/** `export type Ad = | 'a' | 'b';` → ['a','b'] */
const birlesim = (metin, ad, bag) => {
  const m = metin.match(new RegExp(`export type ${ad}\\s*=([\\s\\S]*?);`));
  if (!m) dur(`${bag}: ${ad}`);
  const v = [...m[1].replace(/\/\/.*$/gm, '').matchAll(/'([^']+)'/g)].map(x => x[1]);
  if (!v.length) dur(`${bag}: ${ad} boş`);
  return v;
};

/** Prisma `select: { a: true, b: true }` — fonksiyon gövdesi içinde ilk `select`. */
const secilenler = (metin, fonksiyon, bag) => {
  const i = metin.indexOf(fonksiyon);
  if (i < 0) dur(`${bag}: ${fonksiyon}`);
  const m = metin.slice(i).match(/select:\s*\{([^}]*)\}/);
  if (!m) dur(`${bag}: ${fonksiyon} select`);
  return [...m[1].matchAll(/(\w+):\s*true/g)].map(x => x[1]);
};

const serverSekli = () => {
  const servis = sunucu('src/features/clash/clash.service.ts');
  const eslestirme = sunucu('src/features/clash/clash.matchmaking.ts');
  const motor = sunucu('src/features/clash/clash.engine.ts');
  const soket = sunucu('src/features/clash/clash.socket.ts');
  const ws = sunucu('src/sockets/wssOnline.ts');
  const orders = sunucu('src/features/orders/orders.service.ts');
  const salute = sunucu('src/features/orders/orders.salute.service.ts');

  // getQueueState: iki dönüş ({ inQueue:false } | { inQueue:true, … }) — alanların birleşimi.
  const kuyrukI = eslestirme.indexOf('export async function getQueueState');
  if (kuyrukI < 0) dur('getQueueState');
  const kuyrukGovde = eslestirme.slice(kuyrukI, eslestirme.indexOf('\n}\n', kuyrukI));
  const kuyruk = [...new Set([...kuyrukGovde.matchAll(/^\s*(\w+):/gm)].map(x => x[1]))];
  const katil = eslestirme.match(/export async function joinQueue\([^)]*\):\s*Promise<\{([^}]*)\}>/);
  if (!katil) dur('joinQueue dönüşü');

  const havuz = motor.match(/CLASH_HAVUZ[^=]*=\s*(?:Object\.freeze\()?\[([\s\S]*?)\]\)?;/);
  if (!havuz) dur('CLASH_HAVUZ');
  const kartlar = [...havuz[1].matchAll(/key:\s*'([^']+)'/g)].map(x => x[1]);
  if (!kartlar.length) dur('CLASH_HAVUZ boş');

  const wsTip = ws.match(/subscribe\(CLASH_CHANNEL[\s\S]*?type:\s*'([^']+)'/);
  if (!wsTip) dur('wssOnline clash tipi');

  return {
    clash: {
      gorunum: govdeAlanlari(servis, 'export type ClashGorunum', 'ClashGorunum'),
      alan: govdeAlanlari(servis, 'fields: {', 'ClashGorunum.fields'),
      oynanmis: govdeAlanlari(motor, 'export type ClashOynanmis', 'ClashOynanmis'),
      kart: govdeAlanlari(motor, 'export type ClashKart', 'ClashKart'),
      yetenek: govdeAlanlari(motor, 'export type ClashYetenek =', 'ClashYetenek'),
      yetenekTurleri: birlesim(motor, 'ClashYetenekTuru', 'motor'),
      alanEtkileri: birlesim(motor, 'ClashAlanEtkisi', 'motor'),
      kartAnahtarlari: kartlar,
      liste: secilenler(servis, 'export async function listClashes', 'listClashes'),
      siralama: secilenler(servis, 'export async function getClashLadder', 'getClashLadder'),
      kuyruk,
      kuyrugaGir: [...katil[1].matchAll(/(\w+):/g)].map(x => x[1]),
      durtuSebepleri: birlesim(soket, 'ClashDurtuSebebi', 'soket'),
      durtu: govdeAlanlari(soket, 'export type ClashDurtu =', 'ClashDurtu'),
      wsTipi: wsTip[1],
    },
    orders: {
      standings: govdeAlanlari(orders, 'export interface OrderStandings', 'OrderStandings'),
      me: govdeAlanlari(orders, 'me?: {', 'OrderStandings.me'),
      lastWin: govdeAlanlari(orders, 'lastWin?: {', 'OrderStandings.lastWin'),
      standing: govdeAlanlari(orders, 'export interface OrderStanding ', 'OrderStanding'),
      feedItem: govdeAlanlari(orders, 'export interface OrderFeedItem', 'OrderFeedItem'),
      vanguardItem: govdeAlanlari(orders, 'export interface OrderVanguardItem', 'OrderVanguardItem'),
      orderKeys: birlesim(orders, 'OrderKey', 'orders'),
      saluteAllowance: govdeAlanlari(salute, 'export interface SaluteAllowance', 'SaluteAllowance'),
      saluteItem: govdeAlanlari(salute, 'export interface SaluteFeedItem', 'SaluteFeedItem'),
      saluteFeed: govdeAlanlari(salute, 'export interface SaluteFeedView', 'SaluteFeedView'),
      saluteResult: govdeAlanlari(salute, 'export interface SaluteResult', 'SaluteResult'),
      saluteKodlari: [...new Set([...salute.matchAll(/'(SALUTE_[A-Z_]+|ORDERS_DARK)'/g)].map(x => x[1]))].sort(),
    },
  };
};

// ── YAZ / DOĞRULA ────────────────────────────────────────────────────────

const kaynakNotu = arg('--kaynak');
// KARAR 69 kombo (tools/dil-ustune.mjs): iOS TR'si uygulayana dek üretici uygular.
const dilTablolari = { en: dilOku('en'), tr: dilOku('tr') };
const ustuneSorun = ustuneUygula('lonca', dilTablolari);
for (const ileti of ustuneSorun) console.error(ileti);
const ciktilar = [
  [resolve(BURASI, '..', 'dil', 'en.json'), dilTablolari.en],
  [resolve(BURASI, '..', 'dil', 'tr.json'), dilTablolari.tr],
  [
    resolve(BURASI, 'renkler.json'),
    {
      kimlik: kimlikRenkleri(),
      sabit: {
        primary2: assetRengi('color-primary2'),
        error: assetRengi('color-error'),
        textMutedDark2: assetRengi('color-text-muted-dark2'),
        // `StarfieldBackdrop` Pro dalı (worn yokken): üst/alt `zeminBosluk`, orta `deepNavy`.
        zeminBosluk: swiftSabitRengi('zeminBosluk'),
        deepNavy: swiftSabitRengi('deepNavy'),
      },
    },
  ],
  [resolve(BURASI, 'server-sekil.json'), serverSekli()],
];

let fark = ustuneSorun.length;
for (const [hedef, veri] of ciktilar) {
  const cikti = JSON.stringify(veri, null, 2) + '\n';
  if (DOGRULA) {
    if ((existsSync(hedef) ? readFileSync(hedef, 'utf8') : '') !== cikti) {
      console.error(`🔴 ${hedef.slice(KOK.length + 1)} kaynağıyla uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, cikti);
    console.log(`yazıldı: ${hedef.slice(KOK.length + 1)}`);
  }
}
if (!DOGRULA && kaynakNotu) console.log(`kaynak: ${kaynakNotu}`);
if (DOGRULA) {
  if (fark) process.exit(1);
  console.log('🟢 lonca sözleşmesi iOS + Server ile birebir');
}
