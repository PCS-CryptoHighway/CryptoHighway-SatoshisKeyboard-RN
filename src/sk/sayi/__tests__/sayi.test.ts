/**
 * SAYI — tek biçimleyicinin sözleşmesi (KARAR 52 i · KARAR 62 · K6 · R-K6).
 *
 * S1 ORTAK VEKTÖR: `sayi-vektorleri.json` Server `tests/icerik/sayi-vektorleri.json`
 *    v2'nin (S-K6 c676f8ea) BAYT aynası; her tablo satır satır tutar.
 * S2 AYNA KAYMASI: Server `origin/sk`teki dosya aynayla aynı sürümdeyse onunla,
 *    daha eskiyse (S-K6 henüz `sk`ye inmediyse) `origin/sk-k6-sayi` ile bayt
 *    bayt eşit. `../Server` yoksa ⚪ ölçülemedi (yeşil sayılmaz).
 * S3 ÖLÇÜ = Node `Intl` (CLDR): tablolar yeniden basılır; 20.000 girdi × 2 dil.
 * S4 EKSEN JS: `EKSEN_JS`/`BASAMAK_JS` eval edilir, eksen ve fiyat vektörlerini
 *    tutar; iki grafik sayfası bu metni AYNEN taşır (kopya kayması yok).
 */
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import {
  BASAMAK_JS,
  EKSEN_JS,
  carpanMetni,
  eksenSayisi,
  fiyatBasamagi,
  fiyatDolar,
  fiyatSayisi,
  kaldiracMetni,
  oranMetni,
  sayiMetni,
  yuzdeMetni,
  type SayiDili,
} from '../sayi';
import { GRAFIK_SAYFASI } from '../../terminal/grafik/grafikSayfasi';
import { kardes, olcumlu } from '../../../../tools/jest/kardesDepo';

type S = { n: number; min?: number; max?: number; en: string; tr: string };
type H = { n: number; hane: number; en: string; tr: string };
type Tablo = { surum: number; sayi: S[]; fiyat: S[]; yuzde: S[]; kaldirac: H[]; carpan: S[]; eksen: H[] };
const AYNA = path.join(__dirname, 'sayi-vektorleri.json');
const T: Tablo = JSON.parse(fs.readFileSync(AYNA, 'utf8'));
const DILLER: readonly SayiDili[] = ['en', 'tr'];
const YEREL: Record<SayiDili, string> = { en: 'en-US', tr: 'tr-TR' };
const AYR: Record<SayiDili, [string, string]> = { en: [',', '.'], tr: ['.', ','] };
const eksiSifirsiz = (s: string) => s.replace(/^-(?=0(?:[.,]0+)?$)/, '');
const intlSayi = (n: number, d: SayiDili, min: number, max: number) =>
  eksiSifirsiz(new Intl.NumberFormat(YEREL[d], { minimumFractionDigits: min, maximumFractionDigits: max }).format(n));

// eslint-disable-next-line no-new-func
const EKSEN = new Function(`return (${EKSEN_JS});`)() as (n: number, h: number, b: string, o: string) => string;
// eslint-disable-next-line no-new-func
const BASAMAK = new Function(`return (${BASAMAK_JS});`)() as (f: number) => number;

describe('S1 · ortak vektör (Server ile aynı tablo)', () => {
  it('tablolar dolu (vakum yok)', () => {
    expect(T.surum).toBeGreaterThanOrEqual(2);
    expect(T.sayi.length).toBeGreaterThanOrEqual(10);
    expect(T.fiyat.length).toBeGreaterThanOrEqual(5);
    expect(T.yuzde.length).toBeGreaterThanOrEqual(5);
    expect(T.kaldirac.length).toBeGreaterThanOrEqual(6);
    expect(T.carpan.length).toBeGreaterThanOrEqual(4);
    expect(T.eksen.length).toBeGreaterThanOrEqual(5);
  });
  for (const d of DILLER) {
    it.each(T.sayi.map(s => [`${s.n}/${s.min}-${s.max}`, s] as const))(`sayi ${d} %s`, (_a, s) => {
      expect(sayiMetni(s.n, d, { min: s.min, max: s.max })).toBe(s[d]);
    });
    it.each(T.fiyat.map(s => [String(s.n), s] as const))(`fiyat ${d} %s`, (_a, s) => {
      expect(fiyatSayisi(s.n, d)).toBe(s[d]);
      expect(fiyatDolar(s.n, d)).toBe(s[d].startsWith('-') ? `-$${s[d].slice(1)}` : `$${s[d]}`);
    });
    it.each(T.yuzde.map(s => [String(s.n), s] as const))(`yuzde ${d} %s`, (_a, s) => {
      expect(yuzdeMetni(s.n, d)).toBe(s[d]);
    });
    it.each(T.kaldirac.map(s => [`${s.n}/${s.hane}`, s] as const))(`kaldirac ${d} %s`, (_a, s) => {
      expect(kaldiracMetni(s.n, d, s.hane)).toBe(s[d]);
    });
    it.each(T.carpan.map(s => [`${s.n}/${s.min}-${s.max}`, s] as const))(`carpan ${d} %s`, (_a, s) => {
      expect(carpanMetni(s.n, d, { min: s.min, max: s.max })).toBe(s[d]);
    });
    it.each(T.eksen.map(s => [`${s.n}/${s.hane}`, s] as const))(`eksen ${d} %s`, (_a, s) => {
      expect(eksenSayisi(s.n, d, s.hane)).toBe(s[d]);
    });
  }
});

describe('S2 · ayna kayması (Server)', () => {
  const server = kardes('Server');
  olcumlu(server)('ayna Server dosyasıyla bayt bayt aynı', () => {
    const kok = server.dizin('package.json');
    expect(kok).toBeDefined();
    const yol = 'tests/icerik/sayi-vektorleri.json';
    const goster = (ref: string): string | undefined => {
      try {
        return execFileSync('git', ['-C', kok!, 'show', `${ref}:${yol}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      } catch {
        return undefined;
      }
    };
    // `sk`teki dosya aynanın sürümündeyse kaynak odur; eskiyse S-K6 dalı (sk'ye inene dek).
    let kaynak = goster('origin/sk');
    if (kaynak === undefined || (JSON.parse(kaynak) as Tablo).surum < T.surum) kaynak = goster('origin/sk-k6-sayi');
    expect(kaynak).toBeDefined();
    expect(fs.readFileSync(AYNA, 'utf8')).toBe(kaynak);
  });
});

describe('S3 · CLDR ölçümü', () => {
  it('Intl her satırı yeniden basar', () => {
    for (const d of DILLER) {
      for (const s of T.sayi) expect(`${s.n}:${intlSayi(s.n, d, s.min ?? 0, s.max ?? 2)}`).toBe(`${s.n}:${s[d]}`);
      for (const s of T.kaldirac) expect(`${s.n}:${intlSayi(s.n, d, s.hane, s.hane)}x`).toBe(`${s.n}:${s[d]}`);
      for (const s of T.carpan) expect(`${s.n}:${intlSayi(s.n, d, s.min ?? 0, s.max ?? 2)}x`).toBe(`${s.n}:${s[d]}`);
      for (const s of T.eksen) expect(`${s.n}:${intlSayi(s.n, d, s.hane, s.hane)}`).toBe(`${s.n}:${s[d]}`);
    }
  });
  it('20.000 girdi × 2 dil: fiyatSayisi = Intl (yarım komşuları hariç)', () => {
    let x = 0x51d3_a2b7;
    const rnd = () => {
      x = (Math.imul(x, 1_103_515_245) + 12_345) >>> 0;
      return x / 0x1_0000_0000;
    };
    const fark: string[] = [];
    for (let i = 0; i < 20_000; i++) {
      const v = rnd() * 10 ** Math.floor(rnd() * 13 - 6) * (rnd() < 0.3 ? -1 : 1);
      const b = fiyatBasamagi(v);
      const k = Math.abs(v) * 10 ** b;
      if (Math.abs(k - Math.floor(k) - 0.5) < 1e-6) continue;
      for (const d of DILLER) {
        const a = fiyatSayisi(v, d);
        const c = intlSayi(v, d, b, b);
        if (a !== c && fark.length < 5) fark.push(`${v}/${d}: ${a} ≠ ${c}`);
      }
    }
    expect(fark).toEqual([]);
  });
  it('oranMetni: işaretsiz, TR % önde, sondaki sıfır düşer', () => {
    expect(oranMetni(1, 'tr')).toBe('%1');
    expect(oranMetni(1.5, 'tr')).toBe('%1,5');
    expect(oranMetni(1.5, 'en')).toBe('1.5%');
    expect(oranMetni(0.1, 'en')).toBe('0.1%');
  });
  it('eksi ASCII, U+2212 yok', () => {
    for (const d of DILLER) for (const v of [-1, -0.5, -1234.5, -81108.11]) {
      for (const s of [sayiMetni(v, d), fiyatDolar(v, d), yuzdeMetni(v, d)]) expect(s).not.toContain('−');
    }
  });
});

describe('S4 · eksen JS (WebView içinde koşan metin)', () => {
  it('EKSEN_JS eksen vektörlerini tutar, eksenSayisi ile aynı', () => {
    for (const d of DILLER) {
      const [b, o] = AYR[d];
      for (const s of T.eksen) expect(EKSEN(s.n, s.hane, b, o)).toBe(s[d]);
      for (const s of T.fiyat) expect(EKSEN(s.n, BASAMAK(s.n), b, o)).toBe(s[d]);
      for (const v of [0, 999.5, 1000, 0.125, -2.5, 83280.004]) for (const h of [0, 2, 5, 8]) {
        expect(EKSEN(v, h, b, o)).toBe(eksenSayisi(v, d, h));
      }
    }
  });
  it('BASAMAK_JS = fiyatBasamagi', () => {
    for (const v of [0, 0.001, 0.01, 0.5, 1, 999.99, 1000, 84409.83, -150]) expect(BASAMAK(v)).toBe(fiyatBasamagi(v));
  });
  it('iki grafik sayfası metni AYNEN taşır', () => {
    const html = fs.readFileSync(path.join(__dirname, '../../../../android/app/src/main/assets/charts/grafik.html'), 'utf8');
    for (const sayfa of [GRAFIK_SAYFASI, html]) {
      expect(sayfa).toContain(`var EKSEN = ${EKSEN_JS};`);
      expect(sayfa).toContain(`var BASAMAK = ${BASAMAK_JS};`);
      expect(sayfa).not.toMatch(/fiyatBicim\s*=\s*function\s*\(p\)\s*\{\s*if\s*\(p\s*>=/);
    }
  });
});
