#!/usr/bin/env node
/**
 * SK kabuk SÖZLEŞMESİ — iOS Swift'ten JSON'a (A-10, 2026-09-28).
 *
 * Tek kaynak iOS'tur (ANDROID-MIMARI-NOTU §2.1: "`SKDunya.swift` sözleşmesi =
 * tek kaynak"). Bu betik dört Swift dosyasını SALT OKUR ve
 * `src/sk/kabuk/sozlesme/skDunya.json`u yazar:
 *   · SKYol.swift            → 78 `case` (yol adları, sırasıyla; M2/M3/M4 dahil)
 *   · SKDunya.swift          → 5 dünya · 5 pil · 9 ray · 60 çip (ad + hedef)
 *                              + Pro piyasa tablosu (`proPiyasalari`, M1-E · E-2)
 *   · SKCekmeceIcerigi.swift → çekmecenin rayda olmayan satırları
 *   · SK/Ekranlar/SKRayKoku.swift → DÜNYA İÇİNDE açılan ray çiplerinin yolları
 *     (M3 · I4-A: çip dokunuşu itmez, dünyanın kökünü değiştirir)
 *
 * Neden JSON, neden elle yazılmış TS değil: liste bir KARARDIR (plan §0.3),
 * elle kopyalanırsa bir gün ayrışır ve kimse fark etmez. JSON üretilir, nöbet
 * (`tools/nobet/sk_kabuk_sozlesme.py`) Swift ↔ JSON eşliğini yeniden ölçer.
 *
 * Kullanım:  node tools/sk-kabuk/sozlesme-cikar.mjs [--ios <IOS kök yolu>] [--dogrula]
 *   --dogrula: yazmaz, mevcut JSON ile karşılaştırır; fark varsa çıkış 1.
 * iOS yolu yoksa çıkış 2 ("ölçülemedi"): uydurma sözleşme yazılmaz.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iosKoku } from '../iosKok.mjs';

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = iosKoku(args);
const DOGRULA = args.includes('--dogrula');
const HEDEF = resolve(KOK, 'src/sk/kabuk/sozlesme/skDunya.json');
const KABUK = resolve(IOS, 'CryptoHighway/SK/Kabuk');

const oku = (ad, kat = KABUK) => {
  const yol = resolve(kat, ad);
  if (!existsSync(yol)) {
    console.error(`⚪ ölçülemedi: ${yol} yok`);
    process.exit(2);
  }
  return readFileSync(yol, 'utf8');
};

/** Yorumları ve `#if DEBUG` dışı her şeyi bırakır; yalnız kod satırları kalır. */
const kod = metin =>
  metin
    .split('\n')
    .map(s => s.replace(/\/\/.*$/, ''))
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '');

// ── SKYol: `case ad` satırları, enum gövdesinde, `switch`ten önce ──────────
const yolKaynak = kod(oku('SKYol.swift'));
const yolGovde = yolKaynak.slice(
  yolKaynak.indexOf('enum SKYol'),
  yolKaynak.indexOf('func yurut'),
);
const yollar = [...yolGovde.matchAll(/^\s*case\s+([a-zA-Z0-9_]+)\s*$/gm)].map(m => m[1]);

// ── SKDunya ─────────────────────────────────────────────────────────────
const dunyaKaynak = kod(oku('SKDunya.swift'));
const dunyalar = [...dunyaKaynak
  .slice(dunyaKaynak.indexOf('enum SKDunya'), dunyaKaynak.indexOf('var id: String'))
  .matchAll(/^\s*case\s+([a-z]+)\s*$/gm)].map(m => m[1]);

const switchDegerleri = (fnAdi, tip = 'string') => {
  const b = dunyaKaynak.indexOf(fnAdi);
  const govde = dunyaKaynak.slice(b, dunyaKaynak.indexOf('}', dunyaKaynak.indexOf('switch', b)));
  const re = tip === 'string'
    ? /case \.([a-z]+):\s*return\s+"([^"]*)"/g
    : /case \.([a-z]+):\s*return\s+\.([a-zA-Z]+)/g;
  return Object.fromEntries([...govde.matchAll(re)].map(m => [m[1], m[2]]));
};
const m0Konum = switchDegerleri('var m0Konum');
const yigin = switchDegerleri('var yigin', 'enum');

// etiket(mod:) — terminal moddan okur, ötekiler sabit
const etiketGovde = dunyaKaynak.slice(dunyaKaynak.indexOf('func etiket(mod'), dunyaKaynak.indexOf('func dilAnahtari'));
const etiket = Object.fromEntries([...etiketGovde.matchAll(/case \.([a-z]+):\s*return\s+"([^"]*)"/g)].map(m => [m[1], m[2]]));

// ikon(mod:) — SF Symbol adları (Android'de karşılığı `SkAltNavigator` çizer)
const ikonGovde = dunyaKaynak.slice(dunyaKaynak.indexOf('func ikon(mod'), dunyaKaynak.indexOf('func etiket(mod'));
const ikon = {};
for (const m of ikonGovde.matchAll(/case \.([a-z]+):\s*return\s+(.+)$/gm)) {
  const sf = [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  ikon[m[1]] = sf.length === 2 ? { ranked: sf[0], fun: sf[1] } : sf[0];
}

// pil — `case .dunya:` → `SKPil(secenekler: [...], bilgiKimligi: "...")`
const pilGovde = dunyaKaynak.slice(dunyaKaynak.indexOf('var pil: SKPil'), dunyaKaynak.indexOf('struct SKCip'));
const secenekOku = parca =>
  [...parca.matchAll(/anahtar:\s*"([^"]+)",\s*etiket:\s*"([^"]+)"/g)].map(m => ({ anahtar: m[1], etiket: m[2] }));

// Pro PİYASA pili (M1-E · E-2): `static let proPiyasalari = [("BTC", [...]), ...]`
// — coin tekrar basışla döner, pil o coinin piyasalarını gösterir.
const ppB = dunyaKaynak.indexOf('static let proPiyasalari');
if (ppB < 0) throw new Error('proPiyasalari yok');
const ppGovde = dunyaKaynak.slice(dunyaKaynak.indexOf('=', ppB), dunyaKaynak.indexOf('\n    ]', ppB));
const proPiyasalari = [...ppGovde.matchAll(/\("([A-Z]+)",\s*\[([\s\S]*?)\]\)/g)]
  .map(m => ({ coin: m[1], piyasalar: secenekOku(m[2]) }));
const proBilgi = /proPili\(coin: String\)[\s\S]*?bilgiKimligi:\s*"([^"]+)"/.exec(dunyaKaynak);

const piller = {};
for (const d of dunyalar) {
  const b = pilGovde.indexOf(`case .${d}:`);
  const sonraki = pilGovde.indexOf('case .', b + 1);
  const dal = pilGovde.slice(b, sonraki < 0 ? undefined : sonraki);
  if (/Self\.proPili\(coin:\s*Self\.proPiyasalari\[0\]\.coin\)/.test(dal)) {
    // Sabit giriş = açılış coin'inin pili (iOS `pil` → `proPili(coin: ilk)`).
    piller[d] = { secenekler: proPiyasalari[0].piyasalar, bilgiKimligi: proBilgi[1], varsayilan: proPiyasalari[0].piyasalar[0].anahtar };
    continue;
  }
  const s = pilGovde.indexOf('bilgiKimligi:', b);
  const parca = pilGovde.slice(b, pilGovde.indexOf(')', s));
  // I4-K2: `acikVarsayilan:` yazılmışsa varsayılan o (Train: DŌJŌ); yoksa ilk seçenek.
  const acik = /acikVarsayilan:\s*"([^"]+)"/.exec(pilGovde.slice(b, sonraki < 0 ? undefined : sonraki));
  const secenekler = secenekOku(parca);
  if (acik && !secenekler.some(x => x.anahtar === acik[1])) throw new Error(`${d} pili: bilinmeyen varsayılan ${acik[1]}`);
  piller[d] = {
    secenekler,
    bilgiKimligi: /bilgiKimligi:\s*"([^"]+)"/.exec(parca)[1],
    varsayilan: acik ? acik[1] : secenekler[0].anahtar,
  };
}

// raylar — `static let rayX: [SKCip] = [ .init(ad: "...", hedef: ...), ... ]`
const cipHedefi = ham => {
  if (ham.startsWith('.kok')) return { tur: 'kok' };
  const y = /\.yol\(\.([a-zA-Z0-9_]+)\)/.exec(ham);
  if (y) return { tur: 'yol', yol: y[1] };
  const h = /\.henuzYok\("([^"]*)"\)/.exec(ham);
  if (h) return { tur: 'henuzYok', tas: h[1] };
  throw new Error(`bilinmeyen hedef: ${ham}`);
};
const listeOku = (kaynak, ad) => {
  const b = kaynak.indexOf(`static let ${ad}`);
  if (b < 0) throw new Error(`${ad} yok`);
  const govde = kaynak.slice(kaynak.indexOf('[', b), kaynak.indexOf('\n    ]', b));
  return [...govde.matchAll(/\.init\(ad:\s*"([^"]+)",\s*hedef:\s*([^)]*\)?)\s*\)/g)]
    .map(m => ({ ad: m[1], hedef: cipHedefi(m[2].trim()) }));
};
const rayAdlari = ['rayFun', 'rayRanked', 'rayLessons', 'rayDojo', 'rayWorkshop', 'rayLegend', 'raySignals', 'raySkAi', 'rayPro'];
const raylar = Object.fromEntries(rayAdlari.map(a => [a, listeOku(dunyaKaynak, a)]));

// ray(_:) eşlemesi: dünya + pil değeri → ray adı
const rayGovde = dunyaKaynak.slice(dunyaKaynak.indexOf('func ray(_ pilDegeri'), dunyaKaynak.indexOf('static let rayFun'));
const raySecimi = {};
for (const d of dunyalar) {
  const b = rayGovde.indexOf(`case .${d}:`);
  const satir = rayGovde.slice(b, rayGovde.indexOf('\n', rayGovde.indexOf('return', b)));
  const uclu = /pilDegeri == "([^"]+)" \? Self\.(\w+) : Self\.(\w+)/.exec(satir);
  raySecimi[d] = uclu
    ? { [uclu[1]]: uclu[2], varsayilan: uclu[3] }
    : { varsayilan: /Self\.(\w+)/.exec(satir)[1] };
}

// kendiTusu
const kendiTusu = Object.fromEntries(dunyalar.map(d => [d, d === 'pro' ? 'coinDongusu' : 'tepeYenile']));

// ── Çekmece ─────────────────────────────────────────────────────────────
const cekmeceKaynak = kod(oku('SKCekmeceIcerigi.swift'));
const skFazlasi = listeOku(cekmeceKaynak, 'skFazlasi');
const bolumGovde = cekmeceKaynak.slice(cekmeceKaynak.indexOf('static let bolumler'), cekmeceKaynak.indexOf('static var kapsananYollar'));
const bolumler = [];
for (const m of bolumGovde.matchAll(/\.init\(baslik:\s*"([^"]+)",\s*satirlar:\s*\[([\s\S]*?)\]\),/g)) {
  bolumler.push({
    baslik: m[1],
    satirlar: [...m[2].matchAll(/\.init\(ad:\s*"([^"]+)",\s*hedef:\s*([^)]*\)?)\s*\)/g)]
      .map(x => ({ ad: x[1], hedef: cipHedefi(x[2].trim()) })),
  });
}

// ── Dünya içinde açılan ray çipleri (SKRayKoku) ──────────────────────────
const rayKokKaynak = kod(oku('SKRayKoku.swift', resolve(IOS, 'CryptoHighway/SK/Ekranlar')));
const kumeOku = ad => {
  const m = new RegExp(`static let ${ad}: Set<SKYol> = \\[([^\\]]*)\\]`).exec(rayKokKaynak);
  if (!m) throw new Error(`SKRayKoku.${ad} yok`);
  return [...m[1].matchAll(/\.([a-zA-Z0-9_]+)/g)].map(x => x[1]);
};
const ekranB = rayKokKaynak.indexOf('private static let ekranlar');
const ekranGovde = rayKokKaynak.slice(rayKokKaynak.indexOf('[', ekranB), rayKokKaynak.indexOf('\n    ]', ekranB));
const chEkranlari = [...ekranGovde.matchAll(/^\s*\.([a-zA-Z0-9_]+):/gm)].map(m => m[1]);
// I4-K2 (iOS a8bb2aa0): kabuk 2 sayfaları (Signal › SIGNAL BOARD · ALERTS,
// SK·AI › LIVE FLOW · TOKEN REPORT) da dünya içinde açılır.
// K6 Train (iOS sk-k6-birlesim-6 56e37b73): dört Train kökü (LESSONS · PATHS ·
// MASTERCLASS · PROGRESS) `henuzYok`tan yola geçti, dünya içinde açılır.
if (!/icerideAcilanlar: Set<SKYol> = m3Kokleri\.union\(m4Kokleri\)\.union\(kabuk2Sayfalari\)\.union\(trainKokleri\)\.union\(ekranlar\.keys\)/.test(rayKokKaynak)) {
  throw new Error('SKRayKoku.icerideAcilanlar birleşimi değişti — üretici güncellenmeli');
}
const icerideAcilanlar = { m3: kumeOku('m3Kokleri'), m4: kumeOku('m4Kokleri'), kabuk2: kumeOku('kabuk2Sayfalari'), train: kumeOku('trainKokleri'), chEkranlari };
for (const y of Object.values(icerideAcilanlar).flat()) {
  if (!yollar.includes(y)) throw new Error(`SKRayKoku bilinmeyen yol: ${y}`);
}

const sozlesme = {
  _kaynak: 'IOS/CryptoHighway/SK/{Kabuk/SKYol,Kabuk/SKDunya,Kabuk/SKCekmeceIcerigi,Ekranlar/SKRayKoku}.swift — üretilir, elle düzenlenmez (tools/sk-kabuk/sozlesme-cikar.mjs)',
  dunyalar: dunyalar.map(d => ({ ad: d, m0Konum: m0Konum[d], yigin: yigin[d], etiket: etiket[d] ?? null, ikon: ikon[d], kendiTusu: kendiTusu[d], pil: piller[d], ray: raySecimi[d] })),
  proPiyasalari,
  raylar,
  yollar,
  icerideAcilanlar,
  cekmece: { skFazlasi, bolumler },
  sayim: {
    dunya: dunyalar.length,
    pil: dunyalar.length,
    ray: rayAdlari.length,
    cip: Object.values(raylar).reduce((n, r) => n + r.length, 0),
    yol: yollar.length,
  },
};

const cikti = JSON.stringify(sozlesme, null, 2) + '\n';
if (DOGRULA) {
  const mevcut = existsSync(HEDEF) ? readFileSync(HEDEF, 'utf8') : '';
  if (mevcut !== cikti) {
    console.error('🔴 skDunya.json iOS ile uyuşmuyor — `node tools/sk-kabuk/sozlesme-cikar.mjs` koş');
    process.exit(1);
  }
  console.log(`🟢 sözleşme iOS ile birebir: ${JSON.stringify(sozlesme.sayim)}`);
} else {
  writeFileSync(HEDEF, cikti);
  console.log(`yazıldı: ${HEDEF} ${JSON.stringify(sozlesme.sayim)}`);
}
