#!/usr/bin/env node
/**
 * ⓘ kataloğunun kabuk aynası (A-10, 2026-09-28) — iOS `tools/sk-bilgi/ayna.py`
 * emsali, DAR kapsam: yalnız KABUĞUN çizdiği ⓘ'ler.
 *
 *   · `craft.icerik.json` (+ `-tr`)  ← Server `src/content/sk/info[-tr]/`
 *     (ev Server; Fun/Ranked pilinin ⓘ'si `craft.mode` burada)
 *   · `{landing,strike,wallet,arcade,bar}.icerik.json` (+ `-tr`) ← Server (A-8 uyanış)
 *   · `kabuk.icerik.json` (+ `-tr`)  ← iOS `SK/Bilgi/icerik[-tr]/`
 *     (yerli kabuk sayfaları: `pill.mid` · `pill.kb` · `pill.sig` · `pro.market`;
 *      Server'da yok — iOS'ta da "yerli" işaretli)
 *   · BOŞ KÖK grupları (sk-kabuk2, 2026-09-30) ← Server: M2/M3/M4 yollarının
 *     boş kökü iOS `SKM3KokIskeleti` gibi başlık + ⓘ + OFFLINE çizer; ⓘ
 *     kimliği iOS kökünün kimliğidir (`council.page`, `arena.duel`, `lfa.focus`…,
 *     tablo `src/sk/kabuk/bosKok.ts`). Grup dosyası bütün alınır — sayfa
 *     ayıklamak ikinci bir liste doğururdu.
 *
 * 195 sayfalık tam katalog `@ch/sk-core`nin işidir (ANDROID-MIMARI-NOTU §3.1,
 * A-6); bu ayna paket doğunca oraya taşınır. Manifest `AYNA.json` sha256 taşır;
 * nöbet kaynakla eşliği yeniden ölçer. Kaynak yoksa çıkış 2 (ölçülemedi).
 *
 * Kullanım: node tools/sk-kabuk/bilgi-ayna.mjs [--ios <IOS kök>] [--server <Server kök>] [--dogrula]
 */
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iosKoku } from '../iosKok.mjs';

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const arg = (ad, varsayilan) => {
  const ix = args.indexOf(ad);
  return resolve(ix >= 0 ? args[ix + 1] : varsayilan);
};
// `SK_AYNA_SERVER` (uyanış aynasıyla aynı değişken): Server dalı `sk`ye birleşmeden önce o worktree'ye eşitle.
const SERVER = resolve(arg('--server', process.env.SK_AYNA_SERVER || resolve(KOK, '..', 'Server')), 'src', 'content', 'sk');
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = resolve(iosKoku(args), 'CryptoHighway', 'SK', 'Bilgi');
const HEDEF = resolve(KOK, 'src', 'sk', 'bilgi');
const DOGRULA = args.includes('--dogrula');

/**
 * Server grupları: kabuğun kendi ⓘ'si (`craft`) + boş köklerin grupları.
 * `arcade` boş kökün de grubudur ama aşağıdaki A-8 listesinden (ayıklanarak)
 * BİR KEZ okunur — iki listede olursa sayfa sayısı iki kez sayılır (sk-birlesim3).
 */
const SERVER_GRUPLARI = ['craft',
  'events', 'manip', 'launch', 'council', 'vote', 'hall', 'transparency', 'invite', 'legend',
  'lfa', 'arena', 'mf', 'packs',
  // RN-7 (iOS a8bb2aa0 I4-K2): kabuk 2 boş kökleri — SK INVENTORY `inventory.nft` ·
  // BOARDS `boards.periods` · ALERTS `notify.page` (iOS iskeletlerinin ⓘ'si).
  'inventory', 'boards', 'notify',
  // sk-rn-sk-streak (iOS 9a1a34fe `SKStreakKoku`): SK Streak sayfasının dört ⓘ'si —
  // `streak.page` · `streak.gold` · `streak.milestones` · `trial.path` (ilk adımlar).
  'streak', 'trial',
  // sk-rn-streak-2 (iOS 67889f23 `SKStreakKoku.ilkHafta`): THE FIRST WEEK ⓘ `week.page`.
  'week'];

const KAYNAKLAR = [
  ...SERVER_GRUPLARI.flatMap(g => [
    { ad: `${g}.icerik.json`,    kaynak: resolve(SERVER, 'info', `${g}.icerik.json`),       hedef: 'icerik',    ev: 'Server' },
    { ad: `${g}.icerik.tr.json`, kaynak: resolve(SERVER, 'info-tr', `${g}.icerik.tr.json`), hedef: 'icerik-tr', ev: 'Server' },
  ]),
  { ad: 'kabuk.icerik.json',    kaynak: resolve(IOS, 'icerik', 'kabuk.icerik.json'),        hedef: 'icerik',    ev: 'IOS' },
  { ad: 'kabuk.icerik.tr.json', kaynak: resolve(IOS, 'icerik-tr', 'kabuk.icerik.tr.json'),  hedef: 'icerik-tr', ev: 'IOS' },
  // A-8 uyanış: eşik + 13 vuruşun ⓘ'leri (landing · strike · wallet · arcade · bar), ev Server.
  // Blok 158: Activity'nin `ch.activity.*` ⓘ'leri (TRUE MIND · Market · LFA; iOS `SKBilgiDugmesi`) —
  // `ch` grubu inşaatçı alanı (`kararRef`) taşır → ayıklanır.
  // RN X85 (Server X77 4498dfc4): Train ekranlarının `train.*` ⓘ'leri (P01–P18 dersleri dahil, grup bütün alınır);
  // `kararRef` taşır → ayıklanır.
  ...['landing', 'strike', 'wallet', 'arcade', 'bar', 'ch', 'train'].flatMap(g => [
    { ad: `${g}.icerik.json`,    kaynak: resolve(SERVER, 'info', `${g}.icerik.json`),       hedef: 'icerik',    ev: 'Server', ayikla: true },
    { ad: `${g}.icerik.tr.json`, kaynak: resolve(SERVER, 'info-tr', `${g}.icerik.tr.json`), hedef: 'icerik-tr', ev: 'Server', ayikla: true },
  ]),
];

const sha = m => createHash('sha256').update(m).digest('hex');

/**
 * İNŞAATÇI ALANLARI (A-8): `urun` · `urunKarari` · `kararRef` oyuncuya okunmaz
 * (katalog tipinde YOK) ve iç notlar taşır ("…demo player field" → `simulated_yok`
 * 🔴). `ayikla` işaretli kaynakta sayfalardan atılır; okunan alanlar birebir.
 * Manifestin sha256'sı KAYNAK metnindir (köken); karşılaştırma ayıklanmış hâlle.
 */
const INSAATCI = ['urun', 'urunKarari', 'kararRef'];
const ayiklanmis = metin => {
  const d = JSON.parse(metin);
  for (const sayfa of Object.values(d.sayfalar ?? {})) for (const a of INSAATCI) delete sayfa[a];
  return JSON.stringify(d, null, 1) + '\n';
};
/**
 * TR ONAY KAPISI (RN-7; iOS `tools/sk-bilgi/ayna.py` `tr_onayli` birebir): Server
 * TR dosyası YALNIZ `info/index.json › tr.onayli` grubundaysa aynaya girer.
 * Bekleyen grubun TR'si yazılmaz (varsa silinir) → `SkBilgiKatalog` TR'de EN
 * açar. Liste elle yazılmaz; Server'ın kendi indeksinden okunur.
 */
const indeksYol = resolve(SERVER, 'info', 'index.json');
if (!existsSync(indeksYol)) {
  console.error(`⚪ ölçülemedi: ${indeksYol} yok`);
  process.exit(2);
}
const trIndeks = JSON.parse(readFileSync(indeksYol, 'utf8')).tr;
const trOnayli = new Set(Array.isArray(trIndeks?.onayli) ? trIndeks.onayli : []);
const trBekliyor = k => k.ev === 'Server' && k.hedef === 'icerik-tr' && !trOnayli.has(k.ad.split('.')[0]);

const manifest = { ne: 'SK kabuk ⓘ aynası (A-10, dar kapsam; tam katalog sk-core A-6)', dosyalar: {}, sayfa: 0, trBekleyen: [] };
let fark = 0;
for (const k of KAYNAKLAR) {
  if (trBekliyor(k)) {
    const hedef = resolve(HEDEF, k.hedef, k.ad);
    manifest.trBekleyen.push(`${k.hedef}/${k.ad}`);
    if (DOGRULA) {
      if (existsSync(hedef)) {
        console.error(`🔴 ${k.hedef}/${k.ad} TR onayı yok (Server index.json bekleyen) ama aynada`);
        fark++;
      }
    } else if (existsSync(hedef)) {
      unlinkSync(hedef);
    }
    continue;
  }
  if (!existsSync(k.kaynak)) {
    console.error(`⚪ ölçülemedi: ${k.kaynak} yok`);
    process.exit(2);
  }
  const kaynakMetni = readFileSync(k.kaynak, 'utf8');
  const metin = k.ayikla ? ayiklanmis(kaynakMetni) : kaynakMetni;
  const hedef = resolve(HEDEF, k.hedef, k.ad);
  const sayfa = Object.keys(JSON.parse(metin).sayfalar ?? {}).length;
  manifest.dosyalar[`${k.hedef}/${k.ad}`] = { ev: k.ev, sha256: sha(kaynakMetni), sayfa, ...(k.ayikla ? { ayiklanan: INSAATCI } : {}) };
  if (!k.ad.includes('.tr.')) manifest.sayfa += sayfa;
  if (DOGRULA) {
    if (!existsSync(hedef) || readFileSync(hedef, 'utf8') !== metin) {
      console.error(`🔴 ${k.hedef}/${k.ad} kaynağıyla uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, metin);
  }
}
const manifestMetin = JSON.stringify(manifest, null, 2) + '\n';
const manifestYol = resolve(HEDEF, 'AYNA.json');
if (DOGRULA) {
  if ((existsSync(manifestYol) ? readFileSync(manifestYol, 'utf8') : '') !== manifestMetin) {
    console.error('🔴 AYNA.json uyuşmuyor');
    fark++;
  }
  if (fark) process.exit(1);
  console.log(`🟢 ⓘ aynası kaynakla birebir (${manifest.sayfa} EN sayfa)`);
} else {
  writeFileSync(manifestYol, manifestMetin);
  console.log(`yazıldı: ${Object.keys(manifest.dosyalar).length} dosya, ${manifest.sayfa} EN sayfa`);
}
