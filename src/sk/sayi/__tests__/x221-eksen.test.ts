/**
 * X221 — grafik ekseninde etiketin arkasındaki yuvarlak sayı gizlenir (iOS X102 + X208 · 7711bdb7 + a5e6e97f; web
 * be7d3d1 + 849c7b3). Üç LWC sayfası: Train (`train/grafik/sayfa.ts`), Terminal (`terminal/grafik/grafikSayfasi.ts`),
 * Classic (A-2 `grafik.html`).
 *
 *   G · GIZLE_JS vektörleri — iOS `eksen_js_guard` X102 + X208 vakaları aynen (oran yukarı yuvarlanır · 9 değerlik gizleme
 *       vektörü · 8 canlı vaka: `yuvarlaklar` = biçimleyicinin boş yazdıkları, bağımsız 10 kat ince ızgarada · yeniden
 *       yazma kapısı 8 vektör · çizgi + canlı iki merkez · EN/TR ayraç).
 *   S · sayfa davranışı (sahte LWC, log ölçek) — canlı fiyat merkez; canlı tikte biçimleyici yalnız gizli küme değişince
 *       yazılır; çizgi + canlı birlikte; boş veri gizlemeyi bırakır; dil ayracı.
 *   Ç · kopya çivisi — üç sayfa aynı `GIZLE_JS` metnini taşır.
 */
import fs from 'fs';
import path from 'path';
import { EKSEN_JS } from '../sayi';
import { GIZLE_JS, GIZLE_PAYI } from '../eksenGizle';
import { TRAIN_SAYFASI } from '../../ekranlar/train/grafik/sayfa';
import { GRAFIK_SAYFASI } from '../../terminal/grafik/grafikSayfasi';

type Gizle = { G: number[]; r: number };
type GZApi = {
  bos: Gizle;
  yuvarlak: (p: number) => boolean;
  gizle: (m: number[], c: number, p2: number) => Gizle;
  gizli: (p: number, g: Gizle) => boolean;
  olc: (seri: unknown, m: number[], pay: number) => Gizle;
  yuvarlaklar: (L: number, r: number) => number[] | null;
  yenidenYaz: (y: number | null, n: number, r: number) => boolean;
  ayni: (a: Gizle, b: Gizle) => boolean;
};
// eslint-disable-next-line no-new-func
const GZ = new Function(`return (${GIZLE_JS})();`)() as GZApi;
// eslint-disable-next-line no-new-func
const EKSEN = new Function(`return (${EKSEN_JS});`)() as (
  n: number,
  h: number,
  b: string,
  o: string,
) => string;
const bicim =
  (g: Gizle, ayr: [string, string] = [',', '.']) =>
  (p: number) =>
    GZ.gizli(p, g) ? '' : EKSEN(p, 2, ayr[0], ayr[1]);

const HTML = fs.readFileSync(
  path.join(
    __dirname,
    '../../../../android/app/src/main/assets/charts/grafik.html',
  ),
  'utf8',
);

describe('G · GIZLE_JS (iOS eksen_js_guard X102 + X208 vektörleri)', () => {
  it('G1 oran 4 anlamlı basamağa YUKARI; geçersiz girdi boş gizleme', () => {
    expect(GZ.gizle([1], 100, 101.23456).r).toBeCloseTo(0.01235, 12);
    expect(GZ.gizle([], 100, 101)).toStrictEqual(GZ.bos);
    expect(GZ.gizle([1], 0, 101)).toStrictEqual(GZ.bos);
    expect(GZ.gizle([1], 100, NaN)).toStrictEqual(GZ.bos);
  });

  it('G2 X102 vektörü: çizginin kendi etiketi ve yuvarlak olmayan değer aynen, komşu yuvarlak sayı boş', () => {
    const f = bicim(GZ.gizle([76338.23, 75358.35, 74800], 75358.35, 75600));
    const beklenen: Array<[number, string]> = [
      [75400, ''],
      [76200, ''],
      [75358.35, '75,358.35'],
      [76338.23, '76,338.23'],
      [75400.12, '75,400.12'],
      [76000, '76,000.00'],
      [74800, '74,800.00'],
      [74700, ''],
      [73400, '73,400.00'],
    ];
    expect(beklenen.map(([p]) => f(p))).toStrictEqual(
      beklenen.map(([, s]) => s),
    );
  });

  it('G3 X208 canlı merkez: `yuvarlaklar` biçimleyicinin boş yazdıklarıyla birebir (bağımsız 10 kat ince ızgara)', () => {
    const vakalar: Array<[number, number]> = [
      [68200, 0.0012],
      [68203.17, 0.0012],
      [3000.5, 0.002],
      [150.37, 0.003],
      [0.5432, 0.004],
      [9999.5, 0.0015],
      [100.04, 0.002],
      [1, 0.01],
    ];
    let dolu = 0;
    for (const [L, r] of vakalar) {
      const g = { G: [L], r };
      const alt = L * (1 - r);
      const us = Math.floor(Math.log10(alt)) - 4;
      const n0 = Math.ceil(alt / 10 ** us) - 2;
      const n1 = Math.floor((L * (1 + r)) / 10 ** us) + 2;
      const boslar: number[] = [];
      for (let n = n0; n <= n1; n++) {
        const p = Number(`${n}e${us}`);
        if (GZ.gizli(p, g)) boslar.push(p);
      }
      expect(GZ.yuvarlaklar(L, r)).toStrictEqual(boslar);
      expect(GZ.gizli(L, g)).toBe(false); // canlı etiketin kendisi asla boş değil
      if (boslar.length) dolu += 1;
    }
    expect(dolu).toBeGreaterThanOrEqual(6);
  });

  it('G4 yeniden yazma kapısı: her tikte değil, gizli küme değişince; yuvarlak canlı fiyat korunur', () => {
    expect([
      GZ.yenidenYaz(null, 68203.17, 0.0012),
      GZ.yenidenYaz(68203.17, 68203.17, 0.0012),
      GZ.yenidenYaz(68203.17, 68203.55, 0.0012),
      GZ.yenidenYaz(68203.17, 68210.0, 0.0012),
      GZ.yenidenYaz(68203.17, 68291.31, 0.0012),
      GZ.yenidenYaz(68203.17, 68203.55, NaN),
      GZ.yenidenYaz(68203.17, 68200.0, 0.0012),
      GZ.yenidenYaz(150.31, 150.3, 0.003),
    ]).toStrictEqual([true, false, false, true, true, true, true, true]);
  });

  it('G5 etiketli çizgi (68.100) + canlı (68.203,17) iki merkez: ikisi de komşusunu gizler, iki etiket de görünür', () => {
    const f = bicim({ G: [68100, 68203.17], r: 0.0012 });
    const beklenen: Array<[number, string]> = [
      [68100, '68,100.00'],
      [68203.17, '68,203.17'],
      [68110, ''],
      [68040, ''],
      [68200, ''],
      [68250, ''],
      [68300, '68,300.00'],
      [67900, '67,900.00'],
    ];
    expect(beklenen.map(([p]) => f(p))).toStrictEqual(
      beklenen.map(([, s]) => s),
    );
  });

  it('G6 (a) ayraç uygulamanın dilinden: EN 68,203.17 · TR 68.203,17 (gizleme ayracı değiştirmez)', () => {
    const g = { G: [68203.17], r: 0.0012 };
    expect(bicim(g)(68203.17)).toBe('68,203.17');
    expect(bicim(g, ['.', ','])(68203.17)).toBe('68.203,17');
    expect(bicim(g, ['.', ','])(68300)).toBe('68.300,00');
  });

  it('G7 ölçüm sayfanın ölçeğinde: en küçük merkezin `pay` px yukarısı; pay 18 (iOS etiketPayi)', () => {
    expect(GIZLE_PAYI).toBe(18);
    const seri = {
      priceToCoordinate: (p: number) => 1000 - p,
      coordinateToPrice: (y: number) => 1000 - y,
    };
    expect(GZ.olc(seri, [300, 200, -5, NaN], 18)).toStrictEqual(
      GZ.gizle([300, 200], 200, 218),
    );
    expect(
      GZ.olc({ ...seri, priceToCoordinate: () => null }, [200], 18),
    ).toStrictEqual(GZ.bos);
    expect(GZ.olc(seri, [], 18)).toStrictEqual(GZ.bos);
  });
});

// ── Sahte LWC: log ölçek, 18 px ≈ %0,12 (BTC 68 bin civarında ~$82) ─────────────────────────────────────────────
const K = 15000;
const Y = (p: number) => 500 - K * Math.log(p / 68000);
const P = (y: number) => 68000 * Math.exp((500 - y) / K);
type Seri = {
  bicimSayisi: number;
  formatter: (p: number) => string;
  veri: unknown[];
  cizgiler: unknown[];
};
const motor = () => {
  const seriler: Seri[] = [];
  const seri = () => {
    const s: Seri & Record<string, unknown> = {
      bicimSayisi: 0,
      formatter: () => 'YOK',
      veri: [],
      cizgiler: [],
    };
    const yaz = (o: { priceFormat?: { formatter: (p: number) => string } }) => {
      if (o?.priceFormat) {
        s.bicimSayisi += 1;
        s.formatter = o.priceFormat.formatter;
      }
    };
    s.applyOptions = yaz;
    s.setData = (d: unknown[]) => (s.veri = d);
    s.update = () => {};
    s.createPriceLine = (v: unknown) => {
      const c = { v, applyOptions: () => {} };
      s.cizgiler.push(c);
      return c;
    };
    s.removePriceLine = (c: unknown) =>
      s.cizgiler.splice(s.cizgiler.indexOf(c), 1);
    s.priceToCoordinate = Y;
    s.coordinateToPrice = P;
    seriler.push(s);
    return (o: { priceFormat?: { formatter: (p: number) => string } }) => {
      yaz(o);
      return s;
    };
  };
  const chart = {
    remove: () => {},
    applyOptions: () => {},
    removeSeries: () => {},
    timeScale: () => ({
      fitContent: () => {},
      setVisibleLogicalRange: () => {},
      timeToCoordinate: () => null,
      subscribeVisibleLogicalRangeChange: () => {},
    }),
    priceScale: () => ({ applyOptions: () => {}, width: () => 0 }),
    addCandlestickSeries: (o: never) => seri()(o),
    addLineSeries: (o: never) => seri()(o),
    addAreaSeries: (o: never) => seri()(o),
    addHistogramSeries: (o: never) => seri()(o),
  };
  const LC = {
    createChart: () => chart,
    PriceScaleMode: { Logarithmic: 1 },
    CrosshairMode: { Normal: 0 },
    LineType: { Simple: 0, Curved: 2 },
    LineStyle: { Dashed: 2 },
    version: () => '4.0.0',
  };
  return { LC, seriler };
};
const dugum = (): Record<string, unknown> => {
  const d: Record<string, unknown> & { cocuk: unknown[] } = { cocuk: [] };
  d.appendChild = (c: unknown) => d.cocuk.push(c);
  d.removeChild = (c: unknown) => d.cocuk.splice(d.cocuk.indexOf(c), 1);
  Object.defineProperty(d, 'firstChild', { get: () => d.cocuk[0] });
  d.setAttribute = () => {};
  return d;
};
const kos = (html: string, genel: string) => {
  const m = motor();
  const kap = { clientWidth: 300, clientHeight: 240 };
  const document = {
    getElementById: (id: string) => (id === 's' ? dugum() : kap),
    createElementNS: () => dugum(),
    createDocumentFragment: () => dugum(),
  };
  const window: Record<string, unknown> = {
    LightweightCharts: m.LC,
    ReactNativeWebView: { postMessage: () => {} },
  };
  const betik = html.match(/<script>([\s\S]*)<\/script>/)![1];
  class ResizeObserver {
    observe() {}
  }
  // eslint-disable-next-line no-new-func
  new Function(
    'window',
    'document',
    'requestAnimationFrame',
    'ResizeObserver',
    'performance',
    betik,
  )(window, document, (f: () => void) => f(), ResizeObserver, { now: () => 0 });
  return {
    api: window[genel] as Record<string, (...a: unknown[]) => void>,
    ana: () => m.seriler[0],
  };
};

const TRAIN_AYAR = (yerel: string) => ({
  yazi: 'Y',
  izgara: 'I',
  yaziTipi: 'F',
  yaziBoyu: 10,
  yerel,
  seri: 'mum',
  hacim: null,
  hacimOlcegi: { ust: 0.8, alt: 0 },
  anaOlcek: { ust: 0.1, alt: 0.25 },
  renk: {
    yukselen: 'V',
    dusen: 'Z',
    hacimYuksek: 'H',
    hacimDusuk: 'D',
    ortalama: 'A',
  },
  rozet: { aile: 'R', boyu: 9, agirlik: '700' },
  zamanPayi: 32,
  etiketSol: 4,
  etiketUst: 10,
  isaretPayi: 8,
  cizgiEtiketi: 18,
  noktaCapi: 7,
  dikeyKalinlik: 1,
  dikeyKesik: '3 3',
  olcum: false,
});
const TERMINAL_AYAR = (yerel: string) => ({
  arkaPlan: 'Z',
  yazi: 'Y',
  yaziTipi: 'F',
  yaziBoyu: 10,
  izgara: 'I',
  arti: 'A',
  artis: 'V',
  dusus: 'D',
  yerel,
});
const CLASSIC_AYAR = (yerel: string) => ({
  yerel,
  arkaPlan: 'Z',
  yazi: 'Y',
  yaziTipi: 'F',
  yaziBoyu: 10,
  izgara: 'I',
  artiIsaret: 'A',
  cizgi: 'C',
  alanUst: 'U',
  alanAlt: 'L',
  egri: false,
  aralik: '1D',
  sagBosluk: 2,
  gorunenCubuk: 0,
});

type Sayfa = {
  ad: string;
  html: string;
  genel: string;
  ayar: (yerel: string) => unknown;
  mum: (t: number, close: number) => unknown;
  cizgi: ((fiyat: number) => unknown) | null;
};
const SAYFALAR: Sayfa[] = [
  {
    ad: 'Train',
    html: TRAIN_SAYFASI,
    genel: 'skTrain',
    ayar: TRAIN_AYAR,
    mum: (t, close) => ({
      acilis: t,
      open: close,
      high: close,
      low: close,
      close,
      hacim: 1,
    }),
    cizgi: fiyat => ({
      id: 'tp',
      fiyat,
      renk: 'A',
      stil: 'kesik',
      baslik: 'TP',
    }),
  },
  {
    ad: 'Terminal',
    html: GRAFIK_SAYFASI,
    genel: 'skGrafik',
    ayar: TERMINAL_AYAR,
    mum: (time, close) => ({
      time,
      open: close,
      high: close,
      low: close,
      close,
    }),
    cizgi: fiyat => ({ fiyat, renk: 'A', stil: 'kesik', baslik: 'TP' }),
  },
  {
    ad: 'Classic (grafik.html)',
    html: HTML,
    genel: 'grafik',
    ayar: CLASSIC_AYAR,
    mum: (time, value) => ({ time, value }),
    cizgi: null,
  },
];

describe.each(SAYFALAR)('S · $ad sayfası (sahte LWC)', s => {
  const kur = (yerel = 'en-US') => {
    const k = kos(s.html, s.genel);
    k.api.kur(s.ayar(yerel));
    return k;
  };
  // Her vaka TAZE dizi: Train sayfası `mumlar`ı yerinde günceller (canlı tik son mumu değiştirir).
  const veriYeni = () =>
    [60, 120, 180].map((t, i) => s.mum(t, [68150, 68180, 68203.17][i]));

  it('S1 X208: canlı fiyat merkez — komşu yuvarlak sayı boş, canlı etiket aynen, uzak sayı aynen', () => {
    const { api, ana } = kur();
    api.veri(veriYeni());
    const f = ana().formatter;
    expect(f(68200)).toBe('');
    expect(f(68130)).toBe('');
    expect(f(68203.17)).toBe('68,203.17');
    expect(f(68290)).toBe('68,290.00');
    expect(f(68120)).toBe('68,120.00');
  });

  it('S2 canlı tikte biçimleyici yalnız gizli küme değişince yazılır (her tikte değil)', () => {
    const { api, ana } = kur();
    api.veri(veriYeni());
    const once = ana().bicimSayisi;
    api.guncelle(s.mum(180, 68203.55));
    api.guncelle(s.mum(180, 68204.01));
    expect(ana().bicimSayisi).toBe(once);
    api.guncelle(s.mum(180, 68291.31));
    expect(ana().bicimSayisi).toBe(once + 1);
    const f = ana().formatter;
    expect(f(68200)).toBe('68,200.00');
    expect(f(68300)).toBe('');
    expect(f(68291.31)).toBe('68,291.31');
  });

  it('S3 yuvarlak canlı fiyat asla boş değil (eski merkezin bandında olsa da)', () => {
    const { api, ana } = kur();
    api.veri(veriYeni());
    api.guncelle(s.mum(180, 68200));
    expect(ana().formatter(68200)).toBe('68,200.00');
    expect(ana().formatter(68210)).toBe('');
  });

  it('S4 (a) ayraç uygulamanın dilinden (kurulum ayarı): TR 68.203,17', () => {
    const { api, ana } = kur('tr-TR');
    api.veri(veriYeni());
    expect(ana().formatter(68203.17)).toBe('68.203,17');
    expect(ana().formatter(68300)).toBe('68.300,00');
  });

  it('S5 boş veri gizlemeyi bırakır (X212 boşaltması; ölçek yok)', () => {
    const { api, ana } = kur();
    api.veri(veriYeni());
    api.veri([]);
    expect(ana().veri).toStrictEqual([]);
    expect(ana().formatter(68200)).toBe('68,200.00');
  });

  if (s.cizgi) {
    const cizgi = s.cizgi;
    it("S6 etiketli çizgi + canlı birlikte: iki merkez de çalışır (X102 «Kalan» iOS'ta kapandı)", () => {
      const { api, ana } = kur();
      api.veri(veriYeni());
      api.cizgiler([cizgi(68100)]);
      const f = ana().formatter;
      expect(f(68100)).toBe('68,100.00');
      expect(f(68110)).toBe('');
      expect(f(68040)).toBe('');
      expect(f(68200)).toBe('');
      expect(f(67900)).toBe('67,900.00');
    });
  }
});

describe('Ç · kopya çivisi', () => {
  it('Ç1 üç sayfa aynı GIZLE_JS metnini taşır; biçimleyici gizleme sorusundan geçer', () => {
    expect(TRAIN_SAYFASI).toContain(`var GZ=(${GIZLE_JS})(),GPAY=18;`);
    expect(GRAFIK_SAYFASI).toContain(`var GZ=(${GIZLE_JS})(),GPAY=18,`);
    expect(HTML).toContain(`var GZ = (${GIZLE_JS})();`);
    for (const h of [TRAIN_SAYFASI, GRAFIK_SAYFASI, HTML])
      expect(h).toMatch(/GZ\.gizli\(p, ?gz\) ?\? ?'' ?: ?EKSEN\(/);
  });
});
