#!/usr/bin/env node
/**
 * Piyasa sözleşmesi + dil tablosu ÜRETİCİSİ (A-25, 2026-10-01).
 *
 * Kaynaklar SALT OKUNUR (onların ağacına yazılmaz):
 *   · Server `src/features/sk-piyasa/{piyasa.route,piyasa.controller,
 *     piyasa.service,manip.service,launchpad.rules,manip-defter.rules,
 *     manip-market.rules}.ts` + `prisma/schema.prisma` (enum'lar)
 *     → her uç için yanıt ŞEKLİ (servis fonksiyonunun bildirilen dönüş tipi)
 *       ve istek gövdesinin alanları (zod `body` anahtarları).
 *   · iOS `SK/Servis/SKPiyasaServisi.swift` → iOS'un çağırdığı uç listesi.
 *   · iOS `Localization/{en,tr}.lproj/Localizable.strings` → `sk.m3.piyasa.*`
 *     → `src/sk/piyasa/dil/{en,tr}.json` (A-10 `dil-cikar` deseni).
 *
 * Çıktı: `sozlesme/server.json` (dondurulmuş, jest bunu okur) + `dil/*.json`.
 * Kullanım: node src/sk/piyasa/sozlesme/uret.mjs [--server <dir> [--server-surum <sha>]]
 *          [--ios <dir> [--ios-surum <sha>]] [--dogrula]
 *   --dogrula: yazmaz, karşılaştırır → 0 🟢 · 1 🔴 fark · 2 ⚪ kaynak yok
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { ustuneUygula } from '../../../../tools/dil-ustune.mjs';
import { iosKoku } from '../../../../tools/iosKok.mjs';

const require = createRequire(import.meta.url);
const { okuyucu, prismaEnumlari, yolNormal } = require('./sekil.js');
const ts = require('typescript');
const { cogulMetinleri, cogulYolu } = require('../../../../tools/jest/cogulMetin.js');

const BURA = dirname(fileURLToPath(import.meta.url));
const KOK = resolve(BURA, '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = (ad, varsayilan) => {
  const i = args.indexOf(ad);
  return resolve(i >= 0 ? args[i + 1] : varsayilan);
};
// `SK_AYNA_SERVER` (bilgi aynasıyla aynı değişken): kaynak dal `sk`ye birleşmeden önce o worktree'ye eşitle.
const SERVER = arg('--server', process.env.SK_AYNA_SERVER || resolve(KOK, '..', 'Server'));
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` (`SK_AYNA_IOS` takma ad) → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = iosKoku(args);
const DOGRULA = args.includes('--dogrula');

const PIYASA = 'src/features/sk-piyasa';
const SERVER_DOSYALARI = ['piyasa.service.ts', 'manip.service.ts', 'launchpad.rules.ts', 'manip-defter.rules.ts', 'manip-market.rules.ts'];
// Piyasa DTO'sunun başka modülden aldığı tipler (KARAR 75 b: manip pozisyonu terminalin `KlavyeOzeti`ni taşır).
const SERVER_EK_DOSYALAR = ['src/features/sk-terminal/terminal.rules.ts', 'src/features/sk-klavye/keyboard.rules.ts'];
// RN X41: piyasa geçmişi (iOS Blok 544 · S-P08g) — `/market/klines` + `/market/mark-klines` (`app.ts` `/market` altı).
const MARKET = 'src/features/market';
const MARKET_DOSYALARI = ['klines.route.ts', 'klines.service.ts', 'klines.schema.ts', 'mark-klines.schema.ts'];
const IOS_SERVIS = 'CryptoHighway/SK/Servis/SKPiyasaServisi.swift';
const IOS_DIL = dil => `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`;
const DIL_ONEKI = 'sk.m3.piyasa.';

const gerekli = [
  resolve(SERVER, PIYASA, 'piyasa.route.ts'),
  resolve(SERVER, PIYASA, 'piyasa.controller.ts'),
  resolve(SERVER, 'prisma/schema.prisma'),
  ...SERVER_DOSYALARI.map(d => resolve(SERVER, PIYASA, d)),
  ...SERVER_EK_DOSYALAR.map(d => resolve(SERVER, d)),
  ...MARKET_DOSYALARI.map(d => resolve(SERVER, MARKET, d)),
  resolve(IOS, IOS_SERVIS),
  resolve(IOS, IOS_DIL('en')),
  resolve(IOS, IOS_DIL('tr')),
];
const eksik = gerekli.filter(p => !existsSync(p));
if (eksik.length) {
  console.error(`⚪ ölçülemedi: kaynak yok\n   ${eksik.join('\n   ')}`);
  process.exit(2);
}
const oku = p => readFileSync(p, 'utf8');

/** Kaynağın commit'i: `--server-surum`/`--ios-surum` (arşivden çıkarılmışsa) ya da git HEAD. */
const surumArg = { [SERVER]: args[args.indexOf('--server-surum') + 1], [IOS]: args[args.indexOf('--ios-surum') + 1] };
const surum = dir => {
  if (args.includes(dir === SERVER ? '--server-surum' : '--ios-surum')) return surumArg[dir];
  try {
    return execFileSync('git', ['-C', dir, 'rev-parse', '--short=8', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'dizin';
  }
};

// ── Server: rota → handler → servis fonksiyonu → dönüş şekli ─────────────
const rota = oku(resolve(SERVER, PIYASA, 'piyasa.route.ts'));
const denetleyici = oku(resolve(SERVER, PIYASA, 'piyasa.controller.ts'));
const enumlar = prismaEnumlari(oku(resolve(SERVER, 'prisma/schema.prisma')));
// Ek dosyalar önce: aynı adlı bildirimde piyasa dosyası kazanır.
const sunucu = okuyucu(
  [
    ...SERVER_EK_DOSYALAR.map(d => ({ ad: d, metin: oku(resolve(SERVER, d)) })),
    ...SERVER_DOSYALARI.map(d => ({ ad: d, metin: oku(resolve(SERVER, PIYASA, d)) })),
  ],
  enumlar,
);

/** zod `xSchema = z.object({ body: z.object({ a: …, b: … }) })` → ['a','b']. */
const govdeAlanlari = sema => {
  const bas = denetleyici.indexOf(`export const ${sema} =`);
  if (bas < 0) return null;
  const govde = denetleyici.indexOf('body: z.object({', bas);
  let i = govde + 'body: z.object({'.length;
  let derinlik = 1;
  let ust = '';
  for (; i < denetleyici.length && derinlik > 0; i++) {
    const c = denetleyici[i];
    if ('({['.includes(c)) derinlik++;
    if (')}]'.includes(c)) derinlik--;
    if (derinlik === 1) ust += c;
    else if (derinlik === 2 && '({['.includes(c)) ust += c;
  }
  return [...ust.matchAll(/(?:^|[,{\s])(\w+)\s*:/g)].map(m => m[1]).sort();
};

const uclar = {};
for (const m of rota.matchAll(/router\.(get|post|delete|put|patch)\(\s*'([^']+)'\s*,\s*(?:validator\((\w+)\)\s*,\s*)?(\w+)\s*\)/g)) {
  const [, yontem, yol, sema, handler] = m;
  const h = denetleyici.match(new RegExp(`export const ${handler} = sar\\(\\(req\\) => (\\w+)\\([^\\n]*?\\)(?:, (\\d{3}))?\\);`));
  if (!h) throw new Error(`handler çözülemedi: ${handler}`);
  const anahtar = `${yontem.toUpperCase()} ${yolNormal('/sk' + yol)}`;
  uclar[anahtar] = {
    fonksiyon: h[1],
    durum: Number(h[2] ?? 200),
    istek: sema ? govdeAlanlari(sema) : null,
    yanit: sunucu.donus(h[1]),
  };
}

// ── Server market: piyasa geçmişi (RN X41) ───────────────────────────────
// Rota satır içi handler'la yazılı (`router.get('/klines', skKapisi, validator(…), async …)`), gövde `res.json({ data: cevap })`;
// istemci (`apiClient`) `data` zarfını açar → yanıt şekli zarfın İÇİ. İki kaynak, ikisi de Server'ın kendi bildirimi:
//   · klines: `klines.service.ts` › `KlinesCevabi` (TS arayüzü); `KlinesSorgusu['interval']` aralık tablosunun anahtarları
//     (`klines.schema.ts` › `KLINE_ARALIK_MS`, zod `z.enum(ARALIKLAR)`'ın kaynağı).
//   · mark-klines: `mark-klines.schema.ts` › `markKlinesCevapSemasi` (zod; `MarkKlinesCevabi = z.infer<…>`).
const marketRota = oku(resolve(SERVER, MARKET, 'klines.route.ts'));
const marketSema = oku(resolve(SERVER, MARKET, 'klines.schema.ts'));
const markSema = oku(resolve(SERVER, MARKET, 'mark-klines.schema.ts'));
const araliklar = (() => {
  const m = marketSema.match(/export const KLINE_ARALIK_MS = \{([\s\S]*?)\} as const;/);
  if (!m) throw new Error('market: KLINE_ARALIK_MS çözülemedi');
  return [...m[1].matchAll(/'([^']+)'\s*:/g)].map(x => x[1]).sort();
})();
const aralikTipi = { t: 'enum', v: araliklar };
const marketOkuyucu = okuyucu([
  { ad: 'klines.sorgu (KLINE_ARALIK_MS)', metin: `export type KlinesSorgusu = { interval: ${araliklar.map(a => `'${a}'`).join(' | ')} };` },
  { ad: 'klines.service.ts', metin: oku(resolve(SERVER, MARKET, 'klines.service.ts')) },
]);
/** Küçük zod okuyucusu: `z.object/array/enum/literal/number/string/boolean`; zincir kısıtları (`.int()` · `.positive()` · `.strict()` · `.min()`) şekil değildir. */
const zodSekli = (() => {
  const sf = ts.createSourceFile('mark-klines.schema.ts', markSema, ts.ScriptTarget.Latest, true);
  const sabitler = {};
  sf.forEachChild(n => {
    if (!ts.isVariableStatement(n)) return;
    for (const d of n.declarationList.declarations) {
      let i = d.initializer;
      if (i && ts.isAsExpression(i)) i = i.expression;
      if (ts.isIdentifier(d.name) && i && ts.isArrayLiteralExpression(i) && i.elements.every(ts.isStringLiteral)) {
        sabitler[d.name.text] = i.elements.map(e => e.text).sort();
      }
    }
  });
  const KISIT = new Set(['int', 'positive', 'nonnegative', 'strict', 'min', 'max', 'trim', 'finite']);
  const tip = e => {
    if (!ts.isCallExpression(e) || !ts.isPropertyAccessExpression(e.expression)) throw new Error(`zod çözülemedi: ${e.getText(sf).slice(0, 60)}`);
    const ad = e.expression.name.text;
    const ust = e.expression.expression;
    if (ts.isIdentifier(ust) && ust.text === 'z') {
      const a = e.arguments[0];
      if (ad === 'object') {
        const f = {};
        for (const p of a.properties) f[p.name.getText(sf)] = tip(p.initializer);
        return { t: 'obj', f };
      }
      if (ad === 'array') return { t: 'arr', e: tip(a) };
      if (ad === 'enum') {
        const k = a.getText(sf);
        if (k === 'ARALIKLAR') return aralikTipi;
        if (sabitler[k]) return { t: 'enum', v: sabitler[k] };
        throw new Error(`zod enum çözülemedi: ${k}`);
      }
      if (ad === 'literal') return ts.isStringLiteral(a) ? { t: 'enum', v: [a.text] } : { t: 'number' };
      if (ad === 'number' || ad === 'string' || ad === 'boolean') return { t: ad };
      throw new Error(`zod kurucusu bilinmiyor: z.${ad}`);
    }
    if (KISIT.has(ad)) return tip(ust);
    throw new Error(`zod zinciri bilinmiyor: .${ad}()`);
  };
  let sema;
  sf.forEachChild(n => {
    if (!ts.isVariableStatement(n)) return;
    for (const d of n.declarationList.declarations) if (d.name.getText(sf) === 'markKlinesCevapSemasi') sema = d.initializer;
  });
  if (!sema) throw new Error('market: markKlinesCevapSemasi yok');
  return tip(sema);
})();
for (const [yol, yanit] of [['/klines', marketOkuyucu.ada('KlinesCevabi')], ['/mark-klines', zodSekli]]) {
  // Çapa: rota var ve gövde `data` zarfında (istemci zarfı açar). Yoksa uç tabloya girmez → sözleşme testi kırmızı.
  const bas = marketRota.indexOf(`router.get(\n  '${yol}',`);
  const govde = bas < 0 ? '' : marketRota.slice(bas, marketRota.indexOf('\n);', bas));
  if (!govde.includes('res.json({ data: ')) {
    console.error(`🔴 market: ${yol} rotası ya da \`res.json({ data: … })\` gövdesi bulunamadı`);
    process.exit(1);
  }
  uclar[`GET ${yolNormal('/market' + yol)}`] = { fonksiyon: yol === '/klines' ? 'getKlines' : 'getMarkKlines', durum: 200, istek: null, yanit };
}

// ── iOS: çağrılan uçlar ──────────────────────────────────────────────────
const iosServis = oku(resolve(IOS, IOS_SERVIS));
const iosUclari = [...iosServis.matchAll(/Endpoint\(path:\s*"([^"]+)",\s*method:\s*\.(\w+)/g)]
  .map(m => `${m[2]} ${yolNormal(m[1])}`)
  .sort();

const sozlesme = {
  kaynak: { server: `Server ${surum(SERVER)}`, ios: `IOS ${surum(IOS)}` },
  uretici: 'src/sk/piyasa/sozlesme/uret.mjs',
  not: 'Elle düzenlenmez. Yanıt şekli = Server servis fonksiyonunun bildirilen dönüş tipi; istek = zod body anahtarları.',
  iosUclari,
  uclar: Object.fromEntries(Object.entries(uclar).sort(([a], [b]) => a.localeCompare(b))),
};

// ── iOS dil tablosu ──────────────────────────────────────────────────────
const dilTablosu = dil => {
  const tablo = {};
  for (const m of oku(resolve(IOS, IOS_DIL(dil))).matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (m[1].startsWith(DIL_ONEKI)) tablo[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı) — taşınan anahtar "yok" sayılmaz.
  const sozluk = cogulYolu(resolve(IOS, IOS_DIL(dil)));
  for (const [k, v] of Object.entries(cogulMetinleri(existsSync(sozluk) ? oku(sozluk) : ''))) {
    if (k.startsWith(DIL_ONEKI)) tablo[k] = v;
  }
  return Object.fromEntries(Object.entries(tablo).sort(([a], [b]) => a.localeCompare(b)));
};

// `kaynak` satırı (commit) doğrulamada karşılaştırılmaz: aynı içerik başka commit'te de yeşildir.
const icerik = o => JSON.stringify({ ...o, kaynak: undefined }, null, 2);
// iOS'tan önce uygulanan KARAR satırları (tools/dil-ustune.mjs `piyasa`, Blok 334) — kendiliğinden kapanır.
const tablolar = { en: dilTablosu('en'), tr: dilTablosu('tr') };
const ustuneSorun = ustuneUygula('piyasa', tablolar);
const ciktilar = [
  [resolve(BURA, 'server.json'), JSON.stringify(sozlesme, null, 2) + '\n', icerik],
  [resolve(BURA, '..', 'dil', 'en.json'), JSON.stringify(tablolar.en, null, 2) + '\n', null],
  [resolve(BURA, '..', 'dil', 'tr.json'), JSON.stringify(tablolar.tr, null, 2) + '\n', null],
];

let fark = 0;
for (const ileti of ustuneSorun) {
  console.error(ileti);
  fark++;
}
for (const [hedef, metin, ozet] of ciktilar) {
  if (DOGRULA) {
    const var_ = existsSync(hedef) ? readFileSync(hedef, 'utf8') : '';
    const ayni = ozet ? var_ && icerik(JSON.parse(var_)) === ozet(JSON.parse(metin)) : var_ === metin;
    if (!ayni) {
      console.error(`🔴 ${hedef.replace(KOK + '/', '')} kaynakla uyuşmuyor`);
      fark++;
    }
  } else {
    writeFileSync(hedef, metin);
    console.log(`yazıldı: ${hedef.replace(KOK + '/', '')}`);
  }
}
if (DOGRULA) {
  console.log(fark ? `🔴 ${fark} fark (Server ${surum(SERVER)} · IOS ${surum(IOS)})` : `🟢 sözleşme + dil kaynakla aynı (Server ${surum(SERVER)} · IOS ${surum(IOS)})`);
  process.exit(fark ? 1 : 0);
}
console.log(`uç ${Object.keys(uclar).length} · iOS uç ${iosUclari.length} · dil en ${Object.keys(tablolar.en).length} / tr ${Object.keys(tablolar.tr).length}`);
if (fark) process.exit(1);
