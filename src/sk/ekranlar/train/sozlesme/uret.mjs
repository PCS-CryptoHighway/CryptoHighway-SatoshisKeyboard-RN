#!/usr/bin/env node
/**
 * Train sözleşmesi — Server'dan üretilir (RN X66 → R-P, TRAIN-ESLIK K6). Elle yazım yok: `sunucu.ts` bu betiğin çıktısı.
 *
 * Kaynak (`git show`, kök + ref `tools/jest/kardesRef.js`; çalışma ağacı OKUNMAZ):
 *   · `src/features/sk-train/kalip.arayuz.ts` › TRAIN_KALIPLARI · TRAIN_HATA_HTTP
 *   · `src/features/sk-train/train.schema.ts` (+ içe aldığı dosyalar) — Server'ın kendi esbuild + zod'uyla paketlenip
 *     KOŞULUR; Zod ağacından her uç şemasının TS tipi + biçim denetçisi (`semaOku`) ve her dize listesi üretilir
 *   · `prisma/schema.prisma` › enum SkTrainTurDurum · SkTrainSeferDurum
 * Yöntem web W-P'nin (CryptoHighwayApp `scripts/train-sozlesme-uret.mjs`, Blok 574) aynısıdır; adlar RN'nin (Türkçe).
 * Çıktı repo prettier'ıyla biçimlenir (eslint `prettier/prettier` üretilmiş dosyada da geçer; kural gevşemez).
 *
 * esbuild + zod: Server kökünün `node_modules`ı, yoksa kardeş `../Server/node_modules` (paketlenen kaynak yine
 * `git show` ref'inden; yalnız araç oradan). İkisi de yoksa ⚪.
 *
 * Kullanım: node src/sk/ekranlar/train/sozlesme/uret.mjs [--dogrula] [--zod-sina <girdi.json>]
 *   --dogrula: yazmaz; fark 1 🔴 · Server okunamazsa 2 ⚪ · eş 0 🟢.
 *   --zod-sina: yazmaz; girdi `[{sema, deger}]` (sema = «Semasi»sız ad) → stdout `[true|false…]` = Server Zod'unun
 *     `safeParse` hükmü (test bunu RN `semaOku` ile karşılaştırır: istemcinin sınaması Server'ın kendisine çivili).
 */
import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const BURASI = dirname(fileURLToPath(import.meta.url));
const gerek = createRequire(import.meta.url);
const { kardesKaynak } = gerek('../../../../../tools/jest/kardesRef.js');
const prettier = gerek('prettier');
const SERVER = kardesKaynak('Server');
const CIKTI = resolve(BURASI, 'sunucu.ts');
const args = process.argv.slice(2);
const DOGRULA = args.includes('--dogrula');
const SINA = args.includes('--zod-sina') ? args[args.indexOf('--zod-sina') + 1] : null;
const SEMA = 'src/features/sk-train/train.schema.ts';
const ARAYUZ = 'src/features/sk-train/kalip.arayuz.ts';

const dur = (msg, kod) => {
  console.error(msg);
  process.exit(kod);
};
const gitOku = yol =>
  execFileSync('git', ['-C', SERVER.kok, 'show', `${SERVER.ref}:${yol}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
const oku = yol => {
  try {
    return gitOku(yol);
  } catch {
    return dur(`⚪ Server okunamadı: ${SERVER.kok} @ ${SERVER.ref} ${yol}`, 2);
  }
};

const dizi = (kaynak, ad) => {
  const m = kaynak.match(new RegExp(`export const ${ad} = \\[([^\\]]*)\\] as const`));
  const d = m ? [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]) : [];
  return d.length ? d : dur(`🔴 ${ad} ayrıştırılamadı`, 1);
};
const sayim = (kaynak, ad) => {
  const m = kaynak.match(new RegExp(`^enum ${ad} \\{\\n([\\s\\S]*?)^\\}`, 'm'));
  const d = m ? [...m[1].matchAll(/^\s+([A-Z_]+)\s*$/gm)].map(x => x[1]) : [];
  return d.length ? d : dur(`🔴 ${ad} ayrıştırılamadı`, 1);
};

const arayuz = oku(ARAYUZ);
const sema = oku(SEMA);
const prisma = oku('prisma/schema.prisma');

// ── Server modülü, koşulur: git'ten paketlenir; zod Server'ın node_modules'ından
const modulKoku = [join(SERVER.kok, 'node_modules'), resolve(BURASI, '../../../../../../Server/node_modules')].find(
  k => existsSync(join(k, 'esbuild/lib/main.js')) && existsSync(join(k, 'zod')),
);
if (!modulKoku) dur(`⚪ ölçülemedi: ${SERVER.kok}/node_modules ve ../Server/node_modules içinde esbuild + zod yok`, 2);
const { build } = await import(pathToFileURL(join(modulKoku, 'esbuild/lib/main.js')).href);
const gitteMi = p => {
  try {
    execFileSync('git', ['-C', SERVER.kok, 'cat-file', '-e', `${SERVER.ref}:${p}`], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};
const gittenEklenti = {
  name: 'git',
  setup(b) {
    b.onResolve({ filter: /^git:/ }, a => ({ path: a.path.slice(4), namespace: 'git' }));
    b.onResolve({ filter: /^\./, namespace: 'git' }, a => {
      const taban = posix.normalize(posix.join(posix.dirname(a.importer), a.path));
      const bulunan = [`${taban}.ts`, `${taban}/index.ts`, taban].find(gitteMi);
      return bulunan ? { path: bulunan, namespace: 'git' } : { errors: [{ text: `git'te yok: ${taban}` }] };
    });
    b.onLoad({ filter: /.*/, namespace: 'git' }, a => ({ contents: gitOku(a.path), loader: a.path.endsWith('.json') ? 'json' : 'ts', resolveDir: SERVER.kok }));
  },
};
const gecici = mkdtempSync(join(tmpdir(), 'rn-train-sozlesme-'));
let mod;
try {
  const r = await build({
    stdin: { contents: `export * from 'git:${SEMA}'\nexport { TRAIN_HATA_HTTP } from 'git:${ARAYUZ}'\n`, loader: 'ts', resolveDir: SERVER.kok },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    external: ['@prisma/client'],
    nodePaths: [modulKoku],
    plugins: [gittenEklenti],
    logLevel: 'silent',
  });
  const dosya = join(gecici, 'sema.mjs');
  writeFileSync(dosya, r.outputFiles[0].text);
  mod = await import(pathToFileURL(dosya).href);
} catch (e) {
  dur(`🔴 ${SEMA} @ ${SERVER.ref} paketlenemedi: ${e.message}`, 1);
} finally {
  rmSync(gecici, { recursive: true, force: true });
}

// ── hangi şemalar: uç ailesi (TRAIN §3.4 «(2)»), TrainHataKoduSemasi'ndan başlayarak, dosyanın sırasıyla
const sira = [...sema.matchAll(/^export const (\w+Semasi)\b/gm)].map(m => m[1]);
const bas = sira.indexOf('TrainHataKoduSemasi');
if (bas < 0) dur('🔴 TrainHataKoduSemasi bulunamadı', 1);
const adlar = sira.slice(bas).filter(n => mod[n]?._def);
const ANAHTAR = /^[A-Za-z_$][\w$]*$/;
const adiyla = new Map(adlar.map(n => [mod[n], n.replace(/Semasi$/, '')]));

if (SINA) {
  // Server Zod'unun hükmü — yalnız test için (yazmaz).
  const girdi = JSON.parse(readFileSync(SINA, 'utf8'));
  const hukum = girdi.map(({ sema: s, deger }) => {
    const z = mod[`${s}Semasi`];
    if (!z?._def) dur(`🔴 Server'da ${s}Semasi yok`, 1);
    return z.safeParse(deger).success;
  });
  process.stdout.write(JSON.stringify(hukum));
  process.exit(0);
}

// Şekil: 's' metin · 'n' sonlu sayı · 'i' tamsayı · 'b' mantıksal · 'z' null · 'u' herhangi
// ['e', …] sayım (bu build'in tanımadığı değer kalır: iOS SKHosgoruluSayim) · ['l', v] sabit · ['a', S] liste
// ['N', S] ya da null · ['r', S] kayıt · ['U', [S…]] birleşim · ['D', anahtar, [S…]] etiketli birleşim · ['t', [S…]] çokuz
// ['o', {k: S}, [isteğe bağlı]] nesne (bilinmeyen anahtar yok sayılır: yeni Server ekleyebilir) · ['@', ad] başka şema
const yuru = (s, kok, etiket) => {
  const adli = adiyla.get(s);
  if (adli && s !== kok) return { sekil: ['@', adli], tip: adli };
  const d = s._def;
  const alt = x => yuru(x, kok);
  switch (d.typeName) {
    case 'ZodString':
      return { sekil: 's', tip: 'string' };
    case 'ZodNumber':
      return d.checks.some(c => c.kind === 'int') ? { sekil: 'i', tip: 'number' } : { sekil: 'n', tip: 'number' };
    case 'ZodBoolean':
      return { sekil: 'b', tip: 'boolean' };
    case 'ZodNull':
      return { sekil: 'z', tip: 'null' };
    case 'ZodUnknown':
    case 'ZodAny':
      return { sekil: 'u', tip: 'unknown' };
    case 'ZodLiteral':
      return { sekil: ['l', d.value], tip: JSON.stringify(d.value) };
    case 'ZodEnum': {
      const u = d.values.map(v => JSON.stringify(v)).join(' | ');
      return { sekil: ['e', ...d.values], tip: etiket ? u : `Hosgorulu<${u}>` };
    }
    case 'ZodArray':
      return { sekil: ['a', alt(d.type).sekil], tip: `Array<${alt(d.type).tip}>` };
    case 'ZodNullable': {
      const w = alt(d.innerType);
      return { sekil: ['N', w.sekil], tip: `${w.tip} | null` };
    }
    case 'ZodRecord':
      return { sekil: ['r', alt(d.valueType).sekil], tip: `Record<string, ${alt(d.valueType).tip}>` };
    case 'ZodEffects':
      return yuru(d.schema, kok, etiket);
    case 'ZodUnion': {
      const ws = d.options.map(alt);
      return { sekil: ['U', ws.map(w => w.sekil)], tip: ws.map(w => `(${w.tip})`).join(' | ') };
    }
    case 'ZodDiscriminatedUnion': {
      const ws = d.options.map(o => nesneOf(o, kok, d.discriminator));
      return { sekil: ['D', d.discriminator, ws.map(w => w.sekil)], tip: ws.map(w => `(${w.tip})`).join(' | ') };
    }
    case 'ZodTuple': {
      const ws = d.items.map(alt);
      return { sekil: ['t', ws.map(w => w.sekil)], tip: `[${ws.map(w => w.tip).join(', ')}]` };
    }
    case 'ZodObject':
      return nesneOf(s, kok);
    default:
      return dur(`🔴 okunamayan Zod türü ${d.typeName} (${adiyla.get(kok)})`, 1);
  }
};
function nesneOf(s, kok, etiketAnahtari) {
  if (s._def.typeName === 'ZodEffects') return nesneOf(s._def.schema, kok, etiketAnahtari);
  if (s._def.typeName !== 'ZodObject') return dur(`🔴 etiketli seçenek ${s._def.typeName}`, 1);
  const alanlar = {};
  const istege = [];
  const tipler = [];
  for (const [k, v] of Object.entries(s._def.shape())) {
    let x = v;
    let o = false;
    while (x._def.typeName === 'ZodOptional' || x._def.typeName === 'ZodDefault') {
      o = true;
      x = x._def.innerType;
    }
    const w = yuru(x, kok, k === etiketAnahtari);
    alanlar[k] = w.sekil;
    if (o) istege.push(k);
    tipler.push(`${ANAHTAR.test(k) ? k : JSON.stringify(k)}${o ? '?' : ''}: ${w.tip}`);
  }
  return { sekil: ['o', alanlar, istege], tip: `{ ${tipler.join('; ')} }` };
}

const ILK = {
  TRAIN_KALIPLARI: dizi(arayuz, 'TRAIN_KALIPLARI'),
  DERS_TURLERI: dizi(sema, 'DERS_TURLERI'),
  OYUNCU_DERS_DURUMLARI: dizi(sema, 'OYUNCU_DERS_DURUMLARI'),
  TUR_DURUMLARI: sayim(prisma, 'SkTrainTurDurum'),
  SEFER_DURUMLARI: sayim(prisma, 'SkTrainSeferDurum'),
};
const listeler = Object.entries(mod)
  .filter(([k, v]) => /^[A-Z][A-Z0-9_]+$/.test(k) && !(k in ILK) && Array.isArray(v) && v.length && v.every(x => typeof x === 'string'))
  .sort(([a], [b]) => sema.indexOf(`export const ${a} `) - sema.indexOf(`export const ${b} `));
const http = mod.TRAIN_HATA_HTTP;
if (!http || typeof http !== 'object') dur('🔴 TRAIN_HATA_HTTP okunamadı', 1);
const cikti = adlar.map(n => ({ ad: adiyla.get(mod[n]), ...yuru(mod[n], mod[n]) }));
// Şekil TS sabiti olarak: alan adı anahtar kalır (dize değil) — kaynak taramaları sözcük okur.
const sabit = x =>
  Array.isArray(x)
    ? `[${x.map(sabit).join(', ')}]`
    : x && typeof x === 'object'
    ? `{ ${Object.entries(x).map(([k, v]) => `${ANAHTAR.test(k) ? k : JSON.stringify(k)}: ${sabit(v)}`).join(', ')} }`
    : JSON.stringify(x);
const satir = (ad, d) => `export const ${ad} = [${d.map(x => `'${x}'`).join(', ')}] as const;\n`;

const OKUYUCU = `
// ── okuyucu (üretecin sabit metni): yalnız biçim sınaması; istemci hesap yapmaz (KARAR 61) ──
type Sekil = string | readonly unknown[];
const nesneMi = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
function uyar(s: Sekil, v: unknown): boolean {
  if (typeof s === 'string') {
    if (s === 's') return typeof v === 'string';
    if (s === 'n') return typeof v === 'number' && Number.isFinite(v);
    if (s === 'i') return Number.isSafeInteger(v);
    if (s === 'b') return typeof v === 'boolean';
    if (s === 'z') return v === null;
    return s === 'u';
  }
  const [k, a, b] = s as readonly [string, unknown, unknown];
  switch (k) {
    case 'e': return typeof v === 'string' && v !== '';
    case 'l': return v === a;
    case 'a': return Array.isArray(v) && v.every(x => uyar(a as Sekil, x));
    case 'N': return v === null || uyar(a as Sekil, v);
    case 'r': return nesneMi(v) && Object.values(v).every(x => uyar(a as Sekil, x));
    case 'U': return (a as Sekil[]).some(o => uyar(o, v));
    case 't': return Array.isArray(v) && v.length === (a as Sekil[]).length && (a as Sekil[]).every((o, i) => uyar(o, v[i]));
    case '@': return uyar(SEKILLER[a as SemaAdi], v);
    case 'D': return nesneMi(v) && (b as Sekil[]).some(o => uyar(o, v) && etiketUyar(o, a as string, v[a as string]));
    case 'o': {
      if (!nesneMi(v)) return false;
      const ist = b as string[];
      return Object.entries(a as Record<string, Sekil>).every(([f, x]) => (v[f] === undefined ? ist.includes(f) : uyar(x, v[f])));
    }
  }
  return false;
}
// Etiketli birleşim seçeneğini etiketin TAM değeriyle seçer (bilinmeyen etiket bozuk cevaptır, tahmin değil).
function etiketUyar(o: Sekil, anahtar: string, deger: unknown): boolean {
  const t = (o as readonly [string, Record<string, Sekil>])[1][anahtar];
  if (Array.isArray(t) && t[0] === 'l') return t[1] === deger;
  if (Array.isArray(t) && t[0] === 'e') return t.slice(1).includes(deger);
  return false;
}
/** Server şeması \`ad\` («Semasi»sız), sınanmış: uyarsa değerin kendisi, uymazsa null. */
export function semaOku<K extends SemaAdi>(ad: K, v: unknown): TrainSemalari[K] | null {
  return uyar(SEKILLER[ad], v) ? (v as TrainSemalari[K]) : null;
}
/** Tek şemanın tipli okuyucusu: \`okuyucu('RejimGorunurDurum')(tur.gorunurDurum)\` → RejimGorunurDurum | null. */
export const okuyucu =
  <K extends SemaAdi>(ad: K) =>
  (v: unknown): TrainSemalari[K] | null =>
    semaOku(ad, v);

// ── kalıp sözleşmesi (\`tipler/<kalip>.ts\`): dersin cevabının her parçası hangi Server şeması.
// gorunur = TurDto.gorunurDurum · onizleme = GET /sefer/:id/onizleme · onizlemeSorgusu onun sorgusu · karar = karar gövdesi ·
// sonuc = TurDto.sonuc · turKarnesi / karne = turun ve seferin karnesi · ret = hatanın details'i · izleme = kalıbın izlemesinin
// bindiği SeferDto alanı. Dersin olmayan parçası yazılmaz (dürüst «—»).
export type KalipParcasi = 'gorunur' | 'onizleme' | 'onizlemeSorgusu' | 'karar' | 'sonuc' | 'turKarnesi' | 'karne' | 'ret';
export type KalipSozlesmesi = {
  kalip: (typeof TRAIN_KALIPLARI)[number];
  dersler: Readonly<Record<string, Readonly<Partial<Record<KalipParcasi, SemaAdi>> & { izleme?: keyof SeferDto }>>>;
};
`;

const ham =
  '/**\n * ÜRETİLDİ — elle düzenlenmez: `node src/sk/ekranlar/train/sozlesme/uret.mjs` (RN X66 → R-P).\n' +
  ' * Kaynak: Server `kalip.arayuz.ts` · `train.schema.ts` (Zod, koşularak) · `schema.prisma`. Sıra Server\'ınki.\n */\n' +
  Object.entries(ILK).map(([k, v]) => satir(k, v)).join('') +
  `\n// ── Server'ın hata kodları ve HTTP durumları (kalip.arayuz.ts TRAIN_HATA_HTTP)\n` +
  `export const TRAIN_HATALARI = { ${Object.entries(http).map(([k, v]) => `${k}: ${v}`).join(', ')} } as const;\n` +
  'export type TrainHataAnahtari = keyof typeof TRAIN_HATALARI;\n' +
  `\n// ── train.schema.ts'in dışa açık her dize listesi, Server'ın adıyla\n` +
  listeler.map(([k, v]) => satir(k, v)).join('') +
  `\n// ── uç şemaları (train.schema.ts aile (2)), Server'ın alan adları; sayım bilinmeyen değeri tutar\n` +
  '/** Hoşgörülü sayım (iOS I-P09c `SKHosgoruluSayim`): bu build\'in tanımadığı ham değer DTO\'yu düşürmez. */\n' +
  'export type Hosgorulu<T extends string> = T | (string & {});\n' +
  cikti.map(o => `export type ${o.ad} = ${o.tip};\n`).join('') +
  `export type TrainSemalari = {\n${cikti.map(o => `  ${o.ad}: ${o.ad};\n`).join('')}};\n` +
  'export type SemaAdi = keyof TrainSemalari;\n' +
  `const SEKILLER: Record<SemaAdi, Sekil> = {\n${cikti.map(o => `  ${o.ad}: ${sabit(o.sekil)},\n`).join('')}};\n` +
  'export const SEMA_ADLARI = Object.keys(SEKILLER) as SemaAdi[];\n' +
  OKUYUCU;

const ayar = { ...gerek('../../../../../.prettierrc.js'), parser: 'typescript' };
const metin = prettier.format(ham, ayar);

if (DOGRULA) {
  let mevcut = '';
  try {
    mevcut = readFileSync(CIKTI, 'utf8');
  } catch {
    /* yok = fark */
  }
  if (mevcut !== metin) dur('🔴 train/sozlesme/sunucu.ts Server ile uyuşmuyor — üreticiyi koş ve farkı oku', 1);
  console.log(`🟢 Train sözleşmesi Server ile birebir (${SERVER.ref} · ${cikti.length} şema · ${listeler.length + 5} liste)`);
} else {
  writeFileSync(CIKTI, metin);
  console.log(`yazıldı: ${CIKTI} (${SERVER.ref} · ${cikti.length} şema · ${listeler.length + 5} liste)`);
}
