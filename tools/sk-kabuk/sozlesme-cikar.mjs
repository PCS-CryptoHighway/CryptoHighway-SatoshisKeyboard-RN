#!/usr/bin/env node
/**
 * SK kabuk SÖZLEŞMESİ — iOS Swift'ten JSON'a (A-10, 2026-09-28).
 *
 * Tek kaynak iOS'tur (ANDROID-MIMARI-NOTU §2.1: "`SKDunya.swift` sözleşmesi =
 * tek kaynak"). Bu betik üç Swift dosyasını SALT OKUR ve
 * `src/sk/kabuk/sozlesme/skDunya.json`u yazar:
 *   · SKYol.swift            → 60 `case` (yol adları, sırasıyla)
 *   · SKDunya.swift          → 5 dünya · 5 pil · 9 ray · 61 çip (ad + hedef)
 *   · SKCekmeceIcerigi.swift → çekmecenin rayda olmayan satırları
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

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const iosIx = args.indexOf('--ios');
const IOS = resolve(iosIx >= 0 ? args[iosIx + 1] : resolve(KOK, '..', 'IOS'));
const DOGRULA = args.includes('--dogrula');
const HEDEF = resolve(KOK, 'src/sk/kabuk/sozlesme/skDunya.json');
const KABUK = resolve(IOS, 'CryptoHighway/SK/Kabuk');

const oku = ad => {
  const yol = resolve(KABUK, ad);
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
const piller = {};
for (const d of dunyalar) {
  const b = pilGovde.indexOf(`case .${d}:`);
  const s = pilGovde.indexOf('bilgiKimligi:', b);
  const parca = pilGovde.slice(b, pilGovde.indexOf(')', s));
  piller[d] = {
    secenekler: [...parca.matchAll(/anahtar:\s*"([^"]+)",\s*etiket:\s*"([^"]+)"/g)].map(m => ({ anahtar: m[1], etiket: m[2] })),
    bilgiKimligi: /bilgiKimligi:\s*"([^"]+)"/.exec(parca)[1],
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

const sozlesme = {
  _kaynak: 'IOS/CryptoHighway/SK/Kabuk/{SKYol,SKDunya,SKCekmeceIcerigi}.swift — üretilir, elle düzenlenmez (tools/sk-kabuk/sozlesme-cikar.mjs)',
  dunyalar: dunyalar.map(d => ({ ad: d, m0Konum: m0Konum[d], yigin: yigin[d], etiket: etiket[d] ?? null, ikon: ikon[d], kendiTusu: kendiTusu[d], pil: piller[d], ray: raySecimi[d] })),
  raylar,
  yollar,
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
