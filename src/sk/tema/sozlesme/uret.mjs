#!/usr/bin/env node
/**
 * SK tema SÖZLEŞMESİ — iOS Swift + site kabuğu → JSON (A-7, 2026-10-01).
 *
 * Tek kaynak iOS'tur (plan §0.3 "Temalar" + "Rol kuralları"; ANDROID-MIMARI-NOTU
 * §3.1 `theme/`: "iOS `SKTema.swift`/`Color.swift` ile aynı değerler"). Bu
 * betik aşağıdaki dosyaları SALT OKUR ve `ios-tema.json`u yazar:
 *   · IOS SKTema.swift      → dokuz palet · yazı presetleri · ölçüler · seçici · kapı
 *   · IOS TemaYonetici.swift → Classic teması · varsayılan · derinlik oranı
 *   · IOS RDLYazi.swift     → 16 yazı rolü (punto · aralık · kasa · ağırlık · aile)
 *   · IOS RDLOlcu.swift     → tema dışı ölçüler (çip köşesi · alt bar payı)
 *   · IOS RDLMotion.swift   → süreler ve yaylar
 *   · IOS Color.swift + Assets.xcassets → `rdl*` renk rolleri, Pro (= Classic) dalları,
 *                              tuş gölgesi, kimlik renkleri
 *   · Server site.shell.ts  → cryptohighway.app `:root` token'ları (Default'un ikinci kaynağı)
 * Ayrıca RN `src/theme/colors.ts` (Classic paleti) → `classic-palet.json` (sabit kalır).
 *
 * Neden JSON + elle yazılmış TS ikisi birden: `tokens.ts` okunur, yorumlu ve
 * pakete (`@ch/sk-core/theme`) taşınacak veridir; bu JSON ise iOS'tan ÜRETİLİR.
 * Jest (`__tests__/`) ikisini her rol × tema çiftinde karşılaştırır: elle kopya
 * bir gün ayrışırsa kırmızı yanar. İOS değişirse `--dogrula` kırmızı yanar.
 *
 * Kullanım:  node src/sk/tema/sozlesme/uret.mjs [--ios <IOS kökü>] [--server <Server kökü>] [--dogrula]
 *   --dogrula: yazmaz, mevcut JSON'larla karşılaştırır; fark varsa çıkış 1.
 * Kaynak yoksa çıkış 2 ("ölçülemedi"): uydurma sözleşme yazılmaz.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iosKoku } from '../../../../tools/iosKok.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const KOK = resolve(BURASI, '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = ad => {
  const i = args.indexOf(ad);
  return i >= 0 ? args[i + 1] : undefined;
};
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` (`SK_AYNA_IOS` takma ad) → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = iosKoku(args);
const SERVER = resolve(arg('--server') ?? resolve(KOK, '..', 'Server'));
const DOGRULA = args.includes('--dogrula');
const HEDEF_IOS = resolve(BURASI, 'ios-tema.json');
const HEDEF_CLASSIC = resolve(BURASI, 'classic-palet.json');

const EE = resolve(IOS, 'CryptoHighway/Extensions&Enums');
const ASSET = resolve(IOS, 'CryptoHighway/Assets.xcassets/Colors');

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

/** Yorumlar atılır; yalnız kod kalır. (Dizelerde `//` geçmez — ölçüldü.) */
const kod = metin =>
  metin
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map(s => s.replace(/\/\/.*$/, ''))
    .join('\n');

/** `bas` ile başlayan bölgeyi `son`a kadar keser; bulamazsa durur. */
const bolge = (metin, bas, son) => {
  const i = metin.indexOf(bas);
  if (i < 0) dur(`"${bas}" yok`);
  const j = son ? metin.indexOf(son, i + bas.length) : metin.length;
  if (j < 0) dur(`"${son}" yok ("${bas}" sonrası)`);
  return metin.slice(i, j);
};

/** `case .a, .b:` ya da `default:` → `return …` satırları. */
const durumlar = govde =>
  [...govde.matchAll(/(?:case\s+((?:\.\w+\s*,\s*)*\.\w+)|(default))\s*:\s*return\s+([^\n]+)/g)].map(m => ({
    adlar: m[2] ? ['default'] : m[1].split(',').map(s => s.trim().replace(/^\./, '')),
    deger: m[3].trim(),
  }));

/**
 * `ad: değer` argümanları (dize, sayı, `.vaka`, `nil`, Bool). Bool: X127-3 `cukurOpak`
 * (RN ayna 25d54998) — ayrıştırıcı tanımasaydı alan aynadan SESSİZCE düşerdi.
 */
const argumanlar = metin => {
  const o = {};
  for (const m of metin.matchAll(/(\w+)\s*:\s*("[^"]*"|-?\d+(?:\.\d+)?|\.\w+|nil|true|false)/g)) {
    const v = m[2];
    o[m[1]] =
      v.startsWith('"') ? v.slice(1, -1) : v === 'nil' ? null : v === 'true' || v === 'false' ? v === 'true' : v.startsWith('.') ? v.slice(1) : Number(v);
  }
  return o;
};

// ── SKTema.swift ─────────────────────────────────────────────────────────
const skTema = kod(oku(resolve(EE, 'SKTema.swift')));
const enumGovde = bolge(skTema, 'enum SKTema:', 'var id: String');
const vakalar = [...enumGovde.matchAll(/^\s*case\s+(\w+)(?:\s*=\s*"([^"]+)")?\s*$/gm)].map(m => ({
  swift: m[1],
  ad: m[2] ?? m[1],
}));
if (vakalar.length !== 9) dur(`SKTema ${vakalar.length} vaka (plan §0.3: dokuz)`);
const adi = swift => {
  const v = vakalar.find(x => x.swift === swift);
  if (!v) dur(`bilinmeyen tema vakası .${swift}`);
  return v.ad;
};
const temalar = vakalar.map(v => v.ad);

const temaGovde = bolge(skTema, 'enum SKTema:');
const gorunenAd = {};
for (const d of durumlar(bolge(temaGovde, 'var ad: String {', 'var palet'))) {
  for (const a of d.adlar) gorunenAd[adi(a)] = JSON.parse(d.deger);
}

const palet = {};
for (const m of bolge(skTema, 'var palet: SKPalet {', 'var acik: Bool').matchAll(
  /case\s+\.(\w+)\s*:\s*return\s+SKPalet\(([\s\S]*?)\)/g,
)) {
  palet[adi(m[1])] = argumanlar(m[2]);
}
if (Object.keys(palet).length !== 9) dur(`palet ${Object.keys(palet).length}/9`);

const acikMetni = bolge(skTema, 'var acik: Bool', 'static let lansmanSecicisi');
const acikM = acikMetni.match(/\(([\d.]+)\s*\*\s*r\s*\+\s*([\d.]+)\s*\*\s*g\s*\+\s*([\d.]+)\s*\*\s*b\)\s*\/\s*255\s*>\s*([\d.]+)/);
if (!acikM) dur('acik formülü');
const acikKurali = { katsayi: [Number(acikM[1]), Number(acikM[2]), Number(acikM[3])], esik: Number(acikM[4]) };
const acikMi = hex => {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
  const [kr, kg, kb] = acikKurali.katsayi;
  return (kr * r + kg * g + kb * b) / 255 > acikKurali.esik;
};
const acik = Object.fromEntries(temalar.map(t => [t, acikMi(palet[t].zemin)]));

const renkSemasi = {};
for (const d of durumlar(bolge(skTema, 'var renkSemasi: ColorScheme {', 'var ad: String'))) {
  const sema = d.deger.replace(/^\./, '');
  if (d.adlar[0] === 'default') {
    for (const t of temalar) if (!(t in renkSemasi)) renkSemasi[t] = sema;
  } else for (const a of d.adlar) renkSemasi[adi(a)] = sema;
}

const lansmanM = skTema.match(/static let lansmanSecicisi:\s*\[SKTema\]\s*=\s*\[([^\]]*)\]/);
if (!lansmanM) dur('lansmanSecicisi');
const lansmanSecicisi = lansmanM[1].split(',').map(s => adi(s.trim().replace(/^\./, '')));
const kapiM = skTema.match(/static let acikTemaKapisiYesil\s*=\s*(true|false)/);
if (!kapiM) dur('acikTemaKapisiYesil');

const aileAdlari = {};
for (const d of durumlar(bolge(skTema, 'var ad: String {', 'enum SKYaziSecimi'))) {
  for (const a of d.adlar) if (['sfMono', 'inter', 'sistem'].includes(a)) aileAdlari[a] = JSON.parse(d.deger);
}
const yaziSecimleri = {};
for (const m of bolge(skTema, 'var preset: SKYaziPreseti {', 'struct SKPalet').matchAll(
  /case\s+\.(\w+)\s*:\s*return\s+SKYaziPreseti\(([\s\S]*?)\)/g,
)) {
  yaziSecimleri[m[1]] = argumanlar(m[2]);
}
const yazi = {};
for (const m of bolge(skTema, 'var yazi: SKYaziPreseti {', 'var olcu: SKOlcu').matchAll(
  /case\s+((?:\.\w+\s*,\s*)*\.\w+)\s*:\s*return\s+SKYaziPreseti\(([\s\S]*?)\)/g,
)) {
  for (const a of m[1].split(',')) yazi[adi(a.trim().replace(/^\./, ''))] = argumanlar(m[2]);
}
if (Object.keys(yazi).length !== 9) dur(`yazi preseti ${Object.keys(yazi).length}/9`);

const olcu = {};
const olcuGovde = bolge(skTema, 'var olcu: SKOlcu {');
let olcuVarsayilan;
for (const m of olcuGovde.matchAll(/(?:case\s+((?:\.\w+\s*,\s*)*\.\w+)|(default))\s*:\s*return\s+SKOlcu\(([\s\S]*?)\)/g)) {
  const deger = argumanlar(m[3]);
  if (m[2]) olcuVarsayilan = deger;
  else for (const a of m[1].split(',')) olcu[adi(a.trim().replace(/^\./, ''))] = deger;
}
for (const t of temalar) if (!olcu[t]) olcu[t] = olcuVarsayilan;

// ── TemaYonetici.swift ───────────────────────────────────────────────────
const yonetici = kod(oku(resolve(EE, 'TemaYonetici.swift')));
const tekVaka = (re, ad) => {
  const m = yonetici.match(re);
  if (!m) dur(ad);
  return adi(m[1]);
};
const varsayilanTemaIOS = tekVaka(/static let varsayilanTema:\s*SKTema\s*=\s*\.(\w+)/, 'varsayilanTema');
const classicTema = tekVaka(/static let classicTema:\s*SKTema\s*=\s*\.(\w+)/, 'classicTema');
const oranM = yonetici.match(/static let derinlikOrani\s*=\s*([\d.]+)/);
if (!oranM) dur('derinlikOrani');
const derinlikOrani = Number(oranM[1]);
if (!/t\.acik\s*\?\s*t\.palet\.zemin\s*:\s*karisim\(t\.palet\.zemin,\s*t\.palet\.metin/.test(yonetici)) {
  dur('derinlik kuralı değişti (acik ? zemin : karisim(zemin, metin))');
}
/** `TemaYonetici.karisim` — Swift `.rounded()` pozitifte Math.round ile aynı. */
const karisim = (a, b, oran) => {
  const x = parseInt(a, 16), y = parseInt(b, 16);
  const k = s => {
    const p = (x >> s) & 0xff, q = (y >> s) & 0xff;
    return Math.round(p + (q - p) * oran) & 0xff;
  };
  return [k(16), k(8), k(0)].map(v => v.toString(16).toUpperCase().padStart(2, '0')).join('');
};

// ── RDLYazi.swift ────────────────────────────────────────────────────────
const rdlYazi = kod(oku(resolve(EE, 'RDLYazi.swift')));
const rolEnum = bolge(rdlYazi, 'enum RDLYaziRolu {', 'var punto: CGFloat');
const roller = [...rolEnum.matchAll(/^\s*case\s+(\w+)\s*$/gm)].map(m => m[1]);
const rolAlan = (bas, son) => {
  const o = {};
  for (const d of durumlar(bolge(rdlYazi, bas, son))) for (const a of d.adlar) o[a] = d.deger;
  return o;
};
const punto = rolAlan('var punto: CGFloat {', 'var araliki');
const araliki = rolAlan('var araliki: CGFloat {', 'var kasa');
const kasa = rolAlan('var kasa: Text.Case? {', 'var agirlik');
const agirlik = rolAlan('var agirlik: Font.Weight {', 'var aile');
const aile = rolAlan('var aile: SKYaziAilesi {', 'var stil');
const AGIRLIK = { regular: 400, bold: 700, black: 900 };
const yaziRolleri = {};
for (const r of roller) {
  const p = Number(punto[r]);
  const a = araliki[r];
  const em = a?.match(/^([\d.]+)\s*\*\s*punto$/);
  const ag = agirlik[r]?.replace(/^\./, '');
  const ai = aile[r]?.match(/TemaYonetici\.yazi\.(govde|baslik|etiket)/);
  if (!Number.isFinite(p) || a === undefined || !(r in kasa) || !(ag in AGIRLIK) || !ai) dur(`yazı rolü .${r} eksik`);
  yaziRolleri[r] = {
    punto: p,
    // §0.3 `em` rolleri `em × punto` ile çevrilir; 1.3 rolleri sabit pt taşır.
    aralikEm: em ? Number(em[1]) : null,
    aralik: Math.round((em ? Number(em[1]) * p : Number(a)) * 1e6) / 1e6,
    buyukHarf: kasa[r] === '.uppercase',
    agirlik: AGIRLIK[ag],
    aile: ai[1],
  };
}

// ── RDLOlcu.swift · RDLMotion.swift ──────────────────────────────────────
const rdlOlcu = kod(oku(resolve(EE, 'RDLOlcu.swift')));
const olcuSabit = {};
for (const m of rdlOlcu.matchAll(/static let (\w+):\s*CGFloat\s*=\s*([\d.]+)/g)) olcuSabit[m[1]] = Number(m[2]);

const rdlMotion = kod(oku(resolve(EE, 'RDLMotion.swift')));
const sure = {};
for (const m of rdlMotion.matchAll(/static let (\w+)Suresi:\s*Double\s*=\s*([\d.]+)/g)) sure[m[1]] = Number(m[2]);
const yay = {};
for (const m of rdlMotion.matchAll(/static let (\w+):\s*Animation\s*=\s*\.spring\(response:\s*([\d.]+),\s*dampingFraction:\s*([\d.]+)\)/g)) {
  yay[m[1]] = { response: Number(m[2]), dampingFraction: Number(m[3]) };
}
const egri = {};
for (const m of rdlMotion.matchAll(/static let (\w+):\s*Animation\s*=\s*\.(easeOut|easeInOut)\(duration:\s*(\w+)\)/g)) {
  egri[m[1]] = { egri: m[2], sure: m[3] };
}
const sayi = ad => {
  const m = rdlMotion.match(new RegExp(`static let ${ad}:\\s*(?:Double|Int)\\s*=\\s*([\\d.]+)`));
  if (!m) dur(`RDLMotion.${ad}`);
  return Number(m[1]);
};
const hareket = {
  sure,
  yay,
  egri,
  stagger: sayi('stagger'),
  staggerCap: sayi('staggerCap'),
  breathPeriod: sayi('breathPeriod'),
};

// ── Color.swift + asset kataloğu ─────────────────────────────────────────
const color = kod(oku(resolve(EE, 'Color.swift')));
const assetHex = ad => {
  const kebab = ad.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  for (const aday of [kebab, ad]) {
    const yol = resolve(ASSET, `${aday}.colorset/Contents.json`);
    if (!existsSync(yol)) continue;
    const renkler = JSON.parse(readFileSync(yol, 'utf8')).colors;
    if (renkler.length !== 1) dur(`${aday}: ${renkler.length} görünüm (tek beklendi)`);
    const c = renkler[0].color.components;
    const bayt = v => (String(v).startsWith('0x') ? parseInt(v, 16) : Math.round(Number(v) * 255));
    return {
      hex: [c.red, c.green, c.blue].map(v => bayt(v).toString(16).toUpperCase().padStart(2, '0')).join(''),
      alfa: Number(c.alpha),
    };
  }
  return null;
};
/** Bir `Color` token'ının değeri: `static let ad = Color(hex: "…")` ya da asset. */
const tokenHex = ad => {
  const m = color.match(new RegExp(`static let ${ad}\\s*=\\s*Color\\(hex:\\s*"([0-9A-Fa-f]{6})"\\)`));
  if (m) return { hex: m[1].toUpperCase(), alfa: 1 };
  const a = assetHex(ad);
  if (!a) dur(`token ${ad} ne Color.swift'te ne asset kataloğunda`);
  return a;
};
/** `static var ad: … { … }` gövdesi (tek seviye süslü parantez). */
const govde = ad => {
  const m = color.match(new RegExp(`static var ${ad}:\\s*(?:Color|String)\\s*\\{([\\s\\S]*?)\\n?\\s*\\}`));
  if (!m) dur(`Color.${ad} yok`);
  return m[1].replace(/\s+/g, ' ').trim();
};
/** Bir rengi palet alanına kadar izler: rdlSoluk → brandMuted → brandMutedHex → soluk. */
const paletAlani = (ad, iz = []) => {
  if (iz.length > 6) dur(`renk zinciri çok uzun: ${iz.join(' → ')}`);
  const g = govde(ad);
  let m = g.match(/^TemaYonetici\.palet\.(\w+)$/) ?? g.match(/^Color\(hex:\s*TemaYonetici\.palet\.(\w+)\)$/);
  if (m) return m[1];
  m = g.match(/^Color\(hex:\s*(\w+Hex)\)$/) ?? g.match(/^(\w+)$/);
  if (m) return paletAlani(m[1], [...iz, ad]);
  dur(`Color.${ad} palet alanına izlenemedi: "${g}"`);
};

/** `rdl*` rolleri: Pro dalı (bugünkü kaynak) + öteki temalarda okunan palet alanı. */
const RDL = ['rdlZemin', 'rdlKart', 'rdlGirdi', 'rdlCizgi', 'rdlMetin', 'rdlSoluk', 'rdlVurgu', 'rdlKazanc', 'rdlVeri',
  'rdlZarar', 'rdlAmber', 'rdlKor', 'rdlMenekse', 'rdlVurguUstu', 'rdlSolukIkincil', 'rdlMetinYumusak'];
const renkKurallari = {};
for (const rol of RDL) {
  let g = govde(rol);
  if (rol === 'rdlKart') {
    if (g !== 'kartZemini') dur(`rdlKart artık kartZemini değil: "${g}"`);
    g = govde('kartZemini');
    const m = g.match(/etkinTema == \.pro \? Color\.(\w+)\.opacity\(([\d.]+)\) : Color\(hex: TemaYonetici\.palet\.kart\)\.opacity\(TemaYonetici\.palet\.kartOpaklik\)/);
    if (!m) dur(`kartZemini biçimi değişti: "${g}"`);
    renkKurallari[rol] = { pro: { ...tokenHex(m[1]), alfa: Number(m[2]) }, alan: 'kart', alfaAlani: 'kartOpaklik' };
    continue;
  }
  if (rol === 'rdlCizgi') {
    if (!/^Color\(hex: TemaYonetici\.palet\.cizgi\)\.opacity\(TemaYonetici\.palet\.cizgiOpaklik\)$/.test(g)) dur(`rdlCizgi biçimi: "${g}"`);
    renkKurallari[rol] = { pro: null, alan: 'cizgi', alfaAlani: 'cizgiOpaklik' };
    continue;
  }
  const pro = g.match(/^TemaYonetici\.ortak\.etkinTema == \.pro \? \.?(\w+) : Color\(hex: TemaYonetici\.palet\.(\w+)\)$/);
  if (pro) {
    renkKurallari[rol] = { pro: tokenHex(pro[1]), alan: pro[2] };
    continue;
  }
  renkKurallari[rol] = { pro: null, alan: paletAlani(rol) };
}
const alfaKurali = (ad, re) => {
  const m = govde(ad).match(re);
  if (!m) dur(`${ad} biçimi: "${govde(ad)}"`);
  return Number(m[1]);
};
const alfa = {
  bilgi: alfaKurali('rdlBilgi', /^brandCyan\.opacity\(([\d.]+)\)$/),
  bilgiCerceve: alfaKurali('rdlBilgiCerceve', /^rdlSoluk\.opacity\(([\d.]+)\)$/),
  cam: alfaKurali('rdlCam', /^rdlZemin\.opacity\(([\d.]+)\)$/),
};
for (const [ad, alan] of [['accentFill', 'vurguDolgu'], ['accentBorder', 'vurguCerceve']]) {
  const m = color.match(new RegExp(`func ${ad}\\(\\) -> Color \\{ opacity\\(([\\d.]+)\\) \\}`));
  if (!m) dur(ad);
  alfa[alan] = Number(m[1]);
}
if (paletAlani('brandCyanHex') !== 'vurgu') dur('brandCyan artık vurgu değil');
if (!/^TemaYonetici\.ortak\.etkinTema\.acik \? Color\(hex: TemaYonetici\.palet\.amber\) : brandGold$/.test(govde('rdlAltinMetin'))) {
  dur(`rdlAltinMetin biçimi: "${govde('rdlAltinMetin')}"`);
}

// Tuş gölgesi (M0 `--keyshadow`): sabit dallar + varsayılan "kart × çarpan".
const golgeGovde = bolge(color, 'static var rdlTusGolgesi', 'static var rdlDerinlik');
const golgeSabit = {};
for (const m of golgeGovde.matchAll(/case\s+((?:\.\w+\s*,\s*)*\.\w+)\s*:\s*return Color\(hex:\s*"([0-9A-Fa-f]{6})"\)/g)) {
  for (const a of m[1].split(',')) golgeSabit[adi(a.trim().replace(/^\./, ''))] = m[2].toUpperCase();
}
const carpanM = golgeGovde.match(/red:\s*r\s*\*\s*([\d.]+),\s*green:\s*g\s*\*\s*([\d.]+),\s*blue:\s*b\s*\*\s*([\d.]+)/);
if (!carpanM || carpanM[1] !== carpanM[2] || carpanM[2] !== carpanM[3]) dur('tuş gölgesi çarpanı');
if (!/TemaYonetici\.palet\.kart\)\)\.getRed/.test(golgeGovde)) dur('tuş gölgesi artık kartı okumuyor');
const golgeCarpani = Number(carpanM[1]);

const derinlikProM = govde('rdlDerinlik').match(/^TemaYonetici\.ortak\.etkinTema == \.pro \? \.(\w+) : Color\(hex: TemaYonetici\.derinlik\)$/);
if (!derinlikProM) dur('rdlDerinlik biçimi');
const derinlikPro = tokenHex(derinlikProM[1]);

const sabit = {};
for (const ad of ['coinBTC', 'coinETH', 'coinSOL', 'brandGold', 'inkOnGold']) sabit[ad] = tokenHex(ad).hex;

// ── Çözülmüş renkler: her tema × her rol (iOS'un ekrana koyduğu değer) ───
const renk = {};
const derinlik = {};
const tusGolgesi = {};
for (const t of temalar) {
  const p = palet[t];
  const r = {};
  for (const [rol, k] of Object.entries(renkKurallari)) {
    r[rol] = t === 'pro' && k.pro ? k.pro : { hex: p[k.alan], alfa: k.alfaAlani ? p[k.alfaAlani] : 1 };
  }
  renk[t] = r;
  derinlik[t] = t === 'pro' ? derinlikPro.hex : acik[t] ? p.zemin : karisim(p.zemin, p.metin, derinlikOrani);
  if (golgeSabit[t]) tusGolgesi[t] = golgeSabit[t];
  else {
    const n = parseInt(p.kart, 16);
    tusGolgesi[t] = [16, 8, 0]
      .map(s => Math.round(((n >> s) & 0xff) * golgeCarpani).toString(16).toUpperCase().padStart(2, '0'))
      .join('');
  }
}

// ── Server site.shell.ts `:root` ─────────────────────────────────────────
const site = oku(resolve(SERVER, 'src/features/app/site.shell.ts'));
const kokM = site.match(/:root\s*\{([^}]*)\}/);
if (!kokM) dur('site.shell.ts :root');
const siteTokenleri = {};
for (const m of kokM[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
  const v = m[2].trim();
  const rgba = v.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
  siteTokenleri[m[1]] = rgba
    ? { hex: rgba.slice(1, 4).map(x => Number(x).toString(16).toUpperCase().padStart(2, '0')).join(''), alfa: Number(rgba[4]) }
    : { hex: v.replace(/^#/, '').toUpperCase(), alfa: 1 };
}
const fontM = site.match(/body\s*\{[^}]*font-family:\s*"([^"]+)"/) ?? site.match(/font-family:\s*"([^"]+)"/);
if (!fontM) dur('site font-family');

// ── RN Classic paleti (`src/theme/colors.ts`) ────────────────────────────
const classicKaynak = oku(resolve(KOK, 'src/theme/colors.ts'));
const classic = {};
for (const m of classicKaynak.matchAll(/^\s*(\w+):\s*'([^']+)'/gm)) classic[m[1]] = m[2];

const iosTema = {
  _kaynak: {
    not: 'ÜRETİLDİ — elle düzenlenmez. node src/sk/tema/sozlesme/uret.mjs',
    ios: ['SKTema.swift', 'TemaYonetici.swift', 'RDLYazi.swift', 'RDLOlcu.swift', 'RDLMotion.swift', 'Color.swift', 'Assets.xcassets/Colors']
      .map(d => `IOS/CryptoHighway/${d.endsWith('Colors') ? '' : 'Extensions&Enums/'}${d}`),
    server: 'Server/src/features/app/site.shell.ts',
  },
  temalar,
  gorunenAd,
  palet,
  acikKurali,
  acik,
  renkSemasi,
  lansmanSecicisi,
  acikTemaKapisiYesil: kapiM[1] === 'true',
  varsayilanTemaIOS,
  classicTema,
  aileAdlari,
  yaziSecimleri,
  yazi,
  olcu,
  olcuSabit,
  yaziRolleri,
  hareket,
  renkKurallari,
  alfa,
  renk,
  derinlikOrani,
  derinlik,
  tusGolgesiCarpani: golgeCarpani,
  tusGolgesi,
  sabit,
  site: { tokenler: siteTokenleri, font: fontM[1] },
};
const classicPalet = {
  _kaynak: { not: 'ÜRETİLDİ — RN Classic paleti; plan §0.3 "Classic: bugünkü renkler sabit". node src/sk/tema/sozlesme/uret.mjs', rn: 'src/theme/colors.ts' },
  renkler: classic,
};

const yaz = (yol, veri) => {
  const metin = `${JSON.stringify(veri, null, 2)}\n`;
  if (DOGRULA) {
    const eski = existsSync(yol) ? readFileSync(yol, 'utf8') : '';
    if (eski !== metin) {
      console.error(`🔴 ${yol.slice(KOK.length + 1)} kaynağından ayrıştı — üreticiyi koş ve farkı oku`);
      return false;
    }
    return true;
  }
  writeFileSync(yol, metin);
  return true;
};
const tamam = [yaz(HEDEF_IOS, iosTema), yaz(HEDEF_CLASSIC, classicPalet)].every(Boolean);
const ozet = `${temalar.length} tema · ${Object.keys(renkKurallari).length} renk rolü · ${roller.length} yazı rolü · Classic ${Object.keys(classic).length} renk`;
if (!tamam) process.exit(1);
console.log(`${DOGRULA ? '🟢 eş' : 'yazıldı'}: ${ozet}`);
