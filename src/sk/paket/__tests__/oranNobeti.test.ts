/**
 * A-24 · ORANLAR YALNIZ SUNUCUDAN — iOS `tools/numbers/sk_paket_oran_guard.py`
 * yasalarının Android portu (`src/sk/paket/**`, testler hariç).
 *
 *  O1 LİTERAL ORAN YOK: `weightBps: <sayı>` / `weightBps = <sayı>` kurulmaz.
 *  O2 PROTOTİP TABLOSU YOK: Server `sk-klavye/packs.rules.ts`teki baz puanlar
 *     (≥ 100 tek başına) ve onların yüzde metni ("55%" · "4.5%") ürün kodunda
 *     sayı/metin olarak geçemez. Sayılar sunucudan OKUNUR.
 *  O3 YÜZDE DTO'DAN TÜRER: tablo satırları `oranlar.map` ile gelir, yüzde
 *     `yuzde(o.weightBps` çağrısıyla üretilir.
 *  V  Vakum: ürün dosyası bulunamazsa ya da O2 kümesi boşsa KIRMIZI; Server
 *     kaynağı hiç yoksa O2 ATLANIR ve adında ÖLÇÜLEMEDİ yazar.
 */
import fs from 'fs';
import path from 'path';
import { kosullu } from '../../../../tools/jest/kardesDepo';

const PAKET = path.resolve(__dirname, '..');
const SERVER = process.env.SK_SERVER_DIR || path.resolve(__dirname, '../../../../../Server');
const KURAL = path.join(SERVER, 'src/features/sk-klavye/packs.rules.ts');

const urunDosyalari = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : urunDosyalari(p);
    return /\.(ts|tsx|mjs)$/.test(e.name) ? [p] : [];
  });

/** Yorumlar çıkarılır (yorumda örnek sayı yasak değil, kodda yasak). */
const yorumsuz = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const DOSYALAR = urunDosyalari(PAKET);
const kod = DOSYALAR.map(f => ({ f: path.relative(PAKET, f), s: yorumsuz(fs.readFileSync(f, 'utf8')) }));

describe('SK paket oran nöbeti', () => {
  it('V: ürün dosyaları ve tablo bulundu', () => {
    expect(DOSYALAR.length).toBeGreaterThanOrEqual(8);
    expect(kod.map(k => k.f)).toEqual(expect.arrayContaining(['SkOranTablosu.tsx', 'sozlesme.ts']));
  });

  it('O1: hiçbir ürün dosyasında weightBps sayıyla kurulmaz', () => {
    const ihlal = kod.filter(k => /\bweightBps\s*[:=]\s*[0-9_]+/.test(k.s)).map(k => k.f);
    expect(ihlal).toEqual([]);
  });

  it('O3: satırlar DTO dizisinden, yüzde weightBps\'ten', () => {
    const tablo = kod.find(k => k.f === 'SkOranTablosu.tsx')!.s;
    expect(tablo).toMatch(/oranlar\.map\(/);
    expect(tablo).toMatch(/yuzde\(o\.weightBps,/);
    expect(tablo).toMatch(/oranToplami\(oranlar\) !== TAM_TABLO_BPS/);
  });

  const kuralVar = fs.existsSync(KURAL);
  kosullu(kuralVar, 'Server')(
    kuralVar ? 'O2: prototip baz puanları ve yüzdeleri ürün kodunda yok (Server packs.rules.ts)' : 'O2 — ÖLÇÜLEMEDİ: Server packs.rules.ts yok',
    () => {
      const bpsler = [...fs.readFileSync(KURAL, 'utf8').matchAll(/weightBps:\s*([0-9_]+)/g)].map(m => Number(m[1].replace(/_/g, '')));
      expect(bpsler.length).toBeGreaterThan(0); // V2: biçim değiştiyse boş küme hüküm veremez
      const ihlal: string[] = [];
      for (const { f, s } of kod) {
        const sayilar = new Set([...s.matchAll(/(?<![\w.])([0-9][0-9_]*)(?![\w.])/g)].map(m => Number(m[1].replace(/_/g, ''))));
        for (const b of bpsler) {
          if (b >= 100 && sayilar.has(b)) ihlal.push(`${f}: ${b}`);
          const y = `${b % 100 === 0 ? b / 100 : (b / 100).toFixed(1)}%`;
          if (s.includes(`'${y}'`) || s.includes(`"${y}"`) || s.includes(`\`${y}`)) ihlal.push(`${f}: "${y}"`);
        }
      }
      expect(ihlal).toEqual([]);
    },
  );

  it('nöbet kendini sınar: yasak desen bir örnekte yakalanır', () => {
    expect(/\bweightBps\s*[:=]\s*[0-9_]+/.test("const x = { weightBps: 5_500 }")).toBe(true);
    expect(/\bweightBps\s*[:=]\s*[0-9_]+/.test('yuzde(o.weightBps, dil)')).toBe(false);
  });
});
