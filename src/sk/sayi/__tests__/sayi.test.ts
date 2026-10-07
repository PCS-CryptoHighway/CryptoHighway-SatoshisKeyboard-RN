/**
 * SAYI — tek biçimleyicinin sözleşmesi (KARAR 52 i · KARAR 62 · K6 · R-K6).
 *
 * S1 ORTAK VEKTÖR: `sayi-vektorleri.json` Server `tests/icerik/sayi-vektorleri.json`
 *    v2'nin (S-K6 c676f8ea) BAYT aynası; her tablo satır satır tutar.
 * S2 AYNA KAYMASI: Server `origin/sk`teki dosya aynayla aynı sürümdeyse onunla,
 *    daha eskiyse (S-K6 henüz `sk`ye inmediyse) `origin/sk-k6-sayi` ile bayt
 *    bayt eşit. `../Server` yoksa ⚪ ölçülemedi (yeşil sayılmaz).
 * S3 ÖLÇÜ = KESİN DEĞER: yarım sıfırdan uzağa, sayının kesin ikili değeri
 *    üzerinde (Server `sayi-bicimi.test.ts` ile aynı ölçü); 20.000 girdi × 2
 *    dil, yarım komşuları ATLANMADAN. Intl ayraçta aynı, rakamda yalnız
 *    ikili-yarım kenarında ayrılır (1.005 → Intl 1.01, kural 1.00).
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
  kaldiracTamMetni,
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
/** Kesin açılım (`toFixed(100)`, ECMA-262 kesin) + h haneye ELLE yarım sıfırdan uzağa. */
const kesinGovde = (n: number, h: number): string => {
  const [t, k = ''] = Math.abs(n).toFixed(100).split('.');
  const rakam = (t + k.slice(0, h)).split('').map(Number);
  if ((k[h] ?? '0') >= '5') {
    let i = rakam.length - 1;
    while (i >= 0 && rakam[i] === 9) rakam[i--] = 0;
    if (i < 0) rakam.unshift(1);
    else rakam[i] += 1;
  }
  const s = rakam.join('');
  return h ? `${s.slice(0, s.length - h)}.${s.slice(s.length - h)}` : s;
};
const kesinSayi = (n: number, d: SayiDili, min: number, max: number): string => {
  const [tam, kesirHam = ''] = kesinGovde(n, max).split('.');
  let kesir = kesirHam;
  while (kesir.length > min && kesir.endsWith('0')) kesir = kesir.slice(0, -1);
  const sifir = /^0*$/.test(tam + kesir);
  const [b, o] = AYR[d];
  return (sifir ? '' : n < 0 ? '-' : '') + tam.replace(/\B(?=(\d{3})+(?!\d))/g, b) + (kesir ? o + kesir : '');
};
const ikiliYarimKenari = (n: number, h: number): boolean => {
  const [, k = ''] = String(Math.abs(n)).split('.');
  return !String(n).includes('e') && k.length === h + 1 && k.endsWith('5');
};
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

describe('S3 · kesin değer ölçümü', () => {
  it('kesin değer sayi/fiyat satırlarını yeniden basar; Intl yalnız ikili-yarım kenarında ayrılır', () => {
    let kenar = 0;
    for (const d of DILLER) {
      for (const s of T.sayi) {
        expect(`${s.n}:${kesinSayi(s.n, d, s.min ?? 0, s.max ?? 2)}`).toBe(`${s.n}:${s[d]}`);
        if (intlSayi(s.n, d, s.min ?? 0, s.max ?? 2) !== s[d]) {
          expect(`${s.n}:${ikiliYarimKenari(s.n, s.max ?? 2)}`).toBe(`${s.n}:true`);
          kenar++;
        }
      }
      for (const s of T.fiyat) {
        const b = fiyatBasamagi(s.n);
        expect(`${s.n}:${kesinSayi(s.n, d, b, b)}`).toBe(`${s.n}:${s[d]}`);
        if (intlSayi(s.n, d, b, b) !== s[d]) {
          expect(`${s.n}:${ikiliYarimKenari(s.n, b)}`).toBe(`${s.n}:true`);
          kenar++;
        }
      }
    }
    expect(kenar).toBeGreaterThanOrEqual(4);
  });
  it('kaldıraç · çarpan · eksen Intl ile de aynı', () => {
    for (const d of DILLER) {
      for (const s of T.kaldirac) expect(`${s.n}:${intlSayi(s.n, d, s.hane, s.hane)}x`).toBe(`${s.n}:${s[d]}`);
      for (const s of T.carpan) expect(`${s.n}:${intlSayi(s.n, d, s.min ?? 0, s.max ?? 2)}x`).toBe(`${s.n}:${s[d]}`);
      for (const s of T.eksen) expect(`${s.n}:${intlSayi(s.n, d, s.hane, s.hane)}`).toBe(`${s.n}:${s[d]}`);
    }
  });
  it('20.000 girdi × 2 dil + kenarlar: sayiMetni ve fiyatSayisi = kesin değer (hiçbiri atlanmaz)', () => {
    // Park–Miller (bit işlemsiz, 2^53 altında tam): tohum sabit, koşu tekrarlanır.
    let x = 1_234_567;
    const rnd = () => {
      x = (x * 48_271) % 2_147_483_647;
      return x / 2_147_483_647;
    };
    const fark: string[] = [];
    const G: number[] = [1.005, -1.005, 2.675, 0.285, 1.045, 0.000012345, 8.345];
    for (let i = 0; i < 20_000; i++) G.push(rnd() * 10 ** Math.floor(rnd() * 13 - 6) * (rnd() < 0.3 ? -1 : 1));
    for (const v of G) {
      const b = fiyatBasamagi(v);
      for (const d of DILLER) {
        const a = fiyatSayisi(v, d);
        const c = kesinSayi(v, d, b, b);
        if (a !== c && fark.length < 5) fark.push(`${v}/${d}: ${a} ≠ ${c}`);
        const sm = sayiMetni(v, d, { min: 0, max: 2 });
        const y = kesinSayi(v, d, 0, 2);
        if (sm !== y && fark.length < 5) fark.push(`${v}/${d}/0-2: ${sm} ≠ ${y}`);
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
  it('CH 1.3 kaldıracı: tam sayı aynen (KARAR 62 f), kesirli dilin ayracıyla', () => {
    expect(kaldiracTamMetni(10, 'tr')).toBe('10x');
    expect(kaldiracTamMetni(10, 'en')).toBe('10x');
    expect(kaldiracTamMetni(2.5, 'tr')).toBe('2,5x');
    expect(kaldiracTamMetni(2.5, 'en')).toBe('2.5x');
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

/**
 * S5 · SAYFA DAVRANIŞI: iki grafik sayfasının betiği sahte LightweightCharts ile
 * koşar; `kur(ayar)` + `veri(...)` sonrası kütüphaneye verilen eksen biçimleyicisi
 * TR'de `83.280,00`, EN'de `83,280.00` basar; hane son kapanıştan gelir ve seri
 * `minMove`u haneyle eşleşir. (Metin eşitliği S4'te; burada metnin DAVRANIŞI.)
 */
type Yakalanan = { grafik: Record<string, any>; seri: Record<string, any>[] };
const sayfaKos = (html: string, api: 'skGrafik' | 'grafik') => {
  const betik = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  const y: Yakalanan = { grafik: {}, seri: [] };
  const seriYap = (o: Record<string, any>) => {
    const s: Record<string, any> = { ...o };
    y.seri.push(s);
    return {
      applyOptions: (x: Record<string, any>) => Object.assign(s, x),
      setData: () => undefined,
      update: () => undefined,
      createPriceLine: () => ({}),
      removePriceLine: () => undefined,
    };
  };
  const LC = {
    CrosshairMode: { Normal: 0 },
    LineStyle: { Dashed: 2 },
    LineType: { Curved: 2, Simple: 0 },
    version: () => '4.0.0',
    createChart: (_k: unknown, o: Record<string, any>) => {
      Object.assign(y.grafik, o);
      return {
        addCandlestickSeries: seriYap,
        addAreaSeries: seriYap,
        applyOptions: (x: Record<string, any>) => Object.assign(y.grafik, x),
        remove: () => undefined,
        removeSeries: () => undefined,
        priceScale: () => ({ applyOptions: () => undefined }),
        timeScale: () => ({ fitContent: () => undefined, setVisibleLogicalRange: () => undefined }),
      };
    },
  };
  const pencere: Record<string, any> = { LightweightCharts: LC };
  const belge = { getElementById: () => ({ clientWidth: 300, clientHeight: 200 }) };
  class GozlemciSahte {
    observe() {}
  }
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'ResizeObserver', betik)(pencere, belge, GozlemciSahte);
  return { api: pencere[api] as { kur: (a: object) => void; veri: (d: object[]) => void }, y };
};

describe('S5 · grafik sayfaları eksen biçimini dilden ve son kapanıştan kurar', () => {
  const html = fs.readFileSync(path.join(__dirname, '../../../../android/app/src/main/assets/charts/grafik.html'), 'utf8');
  const sayfalar: Array<[string, string, 'skGrafik' | 'grafik']> = [
    ['terminal (grafikSayfasi.ts)', GRAFIK_SAYFASI, 'skGrafik'],
    ['A-2 (grafik.html)', html, 'grafik'],
  ];
  it.each(sayfalar)('%s', (_ad, sayfa, ad) => {
    for (const [yerel, dil] of [['tr-TR', 'tr'], ['en-US', 'en']] as const) {
      const { api, y } = sayfaKos(sayfa, ad);
      api.kur({ yerel, aralik: '1m', sagBosluk: 4 });
      api.veri([{ time: 1, open: 83000, high: 83300, low: 82900, close: 83280.004, value: 83280.004 }]);
      const bicim = y.grafik.localization.priceFormatter as (p: number) => string;
      expect(bicim(83280)).toBe(eksenSayisi(83280, dil, 2));
      expect(bicim(-0.000001)).toBe(dil === 'tr' ? '0,00' : '0.00');
      // ucuz piyasa: hane 5'e geçer, seri minMove'u da
      api.veri([{ time: 2, open: 0.23, high: 0.24, low: 0.22, close: 0.2325749, value: 0.2325749 }]);
      expect(bicim(0.2325749)).toBe(dil === 'tr' ? '0,23257' : '0.23257');
      const son = y.seri[y.seri.length - 1];
      expect(son.priceFormat.minMove).toBeCloseTo(1e-5, 12);
      expect(son.priceFormat.formatter(1234.5)).toBe(eksenSayisi(1234.5, dil, 5));
    }
  });
});
