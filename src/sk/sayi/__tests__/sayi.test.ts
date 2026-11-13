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
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';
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
  kisaSayiMetni,
  oranMetni,
  sayiDizesiMetni,
  sayiMetni,
  tamSayiMetni,
  yuzdeEki,
  yuzdeMetni,
  yuzdeSabit,
  type SayiDili,
} from '../sayi';
import { GRAFIK_SAYFASI } from '../../terminal/grafik/grafikSayfasi';
import { kardes, olcumlu, kardesKaynak } from '../../../../tools/jest/kardesDepo';

type S = { n: number; min?: number; max?: number; en: string; tr: string };
type H = { n: number; hane: number; en: string; tr: string };
type D = { s: string; en: string; tr: string };
type Tablo = { surum: number; sayi: S[]; fiyat: S[]; yuzde: S[]; dize: D[]; kaldirac: H[]; carpan: S[]; eksen: H[] };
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
    expect(T.dize.length).toBeGreaterThanOrEqual(5);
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
    it.each(T.dize.map(s => [s.s, s] as const))(`dize ${d} %s`, (_a, s) => {
      expect(sayiDizesiMetni(s.s, d)).toBe(s[d]);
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
    let kaynak = goster(kardesKaynak('Server').ref);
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
  it('oranMetni: eksi % den önce (TR `-%5`, eski `%-5` değil)', () => {
    expect(oranMetni(-5, 'tr')).toBe('-%5');
    expect(oranMetni(-5, 'en')).toBe('-5%');
  });
  it('yuzdeSabit: toFixed yerine sabit hane, % dilin yerinde (RN-tr-bicim)', () => {
    expect(yuzdeSabit(45, 'en', 0)).toBe('45%');
    expect(yuzdeSabit(45, 'tr', 0)).toBe('%45');
    expect(yuzdeSabit(1.2, 'en')).toBe('1.20%');
    expect(yuzdeSabit(1.2, 'tr')).toBe('%1,20');
    expect(yuzdeSabit(-0.5, 'en')).toBe('-0.50%');
    expect(yuzdeSabit(-0.5, 'tr')).toBe('-%0,50');
    expect(yuzdeSabit(9.375, 'tr', 2, true)).toBe(yuzdeMetni(9.375, 'tr'));
    expect(yuzdeSabit(-0.001, 'tr')).toBe('%0,00');
    expect(yuzdeSabit(1234.5, 'tr', 1)).toBe('%1.234,5');
    expect(yuzdeSabit(NaN, 'tr')).toBe('—');
  });
  it('yuzdeEki: biçimli gövdeye dilin %si, işaret önde', () => {
    expect(yuzdeEki('85', 'en')).toBe('85%');
    expect(yuzdeEki('85', 'tr')).toBe('%85');
    expect(yuzdeEki('+0,1', 'tr')).toBe('+%0,1');
    expect(yuzdeEki('-1.5', 'en')).toBe('-1.5%');
    expect(yuzdeEki('—', 'tr')).toBe('—');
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
  // X230: sayfanın kare kuyruğu (X221 eksen gizlemesi `requestAnimationFrame`
  // ister) teste bağlı kalır. Küresel rAF (RN jest kurulumu = gerçek
  // `setTimeout 0`) test dosyası kapandıktan sonra ateşleniyor ve sahte
  // seride olmayan `priceToCoordinate` hatası AYNI worker'daki bir sonraki
  // dosyanın testine düşüyordu (akis · streak-hatirlatici kırmızıları).
  // Kuyruk burada boşaltılmaz: S5 biçimi ölçer, gizlemeyi x221-eksen.test sınar.
  const kareler: Array<() => void> = [];
  const kareIste = (f: () => void) => {
    kareler.push(f);
    return kareler.length;
  };
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'ResizeObserver', 'requestAnimationFrame', betik)(
    pencere,
    belge,
    GozlemciSahte,
    kareIste,
  );
  return { api: pencere[api] as { kur: (a: object) => void; veri: (d: object[]) => void }, y, kareler };
};

describe('S5 · grafik sayfaları eksen biçimini dilden ve son kapanıştan kurar', () => {
  const html = fs.readFileSync(path.join(__dirname, '../../../../android/app/src/main/assets/charts/grafik.html'), 'utf8');
  const sayfalar: Array<[string, string, 'skGrafik' | 'grafik']> = [
    ['terminal (grafikSayfasi.ts)', GRAFIK_SAYFASI, 'skGrafik'],
    ['A-2 (grafik.html)', html, 'grafik'],
  ];
  it.each(sayfalar)('%s', (_ad, sayfa, ad) => {
    const kureselKare = jest.spyOn(globalThis, 'requestAnimationFrame');
    for (const [yerel, dil] of [['tr-TR', 'tr'], ['en-US', 'en']] as const) {
      const { api, y, kareler } = sayfaKos(sayfa, ad);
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
      // ölçüm planlandı ama sayfanın sahte kuyruğunda kaldı (küresel saate sızmadı)
      expect(kareler.length).toBeGreaterThan(0);
    }
    // X230: sayfa betiği test bittikten sonra ateşlenecek gerçek kare kuramaz
    expect(kureselKare).not.toHaveBeenCalled();
    kureselKare.mockRestore();
  });
});

/**
 * S6 · RN'in iki yardımcısı (Server'da karşılığı yok): `tamSayiMetni` (iOS
 * `TrueScale.exact`) ve `kisaSayiMetni` (iOS `formatToShortNumber`). Beş ekran
 * modülünün eski en-US kopyaları buraya indi (R-K6b); EN çıktısı eski kopyayla
 * bayt bayt aynı kalmalı, TR yalnız ayraç ve kademe harfi değişir.
 */
describe('S6 · tam ve kısa sayı (puan, üye, skor, Gold adedi)', () => {
  /** Eski lonca/sezon/ayarlar kopyası (R-K6 öncesi, en-US) — EN ölçüsü. */
  const eskiKisa = (n: number): string => {
    if (Number.isNaN(n)) return '0';
    const EK = ['', 'K', 'M', 'B', 'T', 'q', 'Q', 's', 'S', 'O', 'N', 'd', 'U', 'D', '!', '@', '#', '$', '%', '^', '&', '*'];
    const m = Math.abs(n);
    if (m < 1000) return Math.floor(n) === n ? String(Math.trunc(n)) : String(Math.floor(n * 100 + 1e-9) / 100);
    let kat = Math.floor(Math.log10(m) / 3);
    if (kat >= EK.length) kat = EK.length - 1;
    let y = Math.floor((n / Math.pow(1000, kat)) * 10) / 10;
    if (y >= 1000) y = 999.9;
    else if (y <= -1000) y = -999.9;
    const t = y.toFixed(1);
    return (t.endsWith('.0') ? t.slice(0, -2) : t) + EK[kat];
  };
  it.each([
    [0, '0', '0'],
    [999, '999', '999'],
    [0.29, '0.29', '0,29'],
    [1500, '1.5K', '1,5\u00A0B'],
    [22_500, '22.5K', '22,5\u00A0B'],
    [1_000, '1K', '1\u00A0B'],
    [999_999, '999.9K', '999,9\u00A0B'],
    [3_400_000, '3.4M', '3,4\u00A0Mn'],
    [747_300_000_000, '747.3B', '747,3\u00A0Mr'],
    [2e12, '2T', '2\u00A0Tn'],
    [-1500, '-1.5K', '-1,5\u00A0B'],
  ] as const)('kisaSayiMetni %p', (n, en, tr) => {
    expect(kisaSayiMetni(n, 'en')).toBe(en);
    expect(kisaSayiMetni(n, 'tr')).toBe(tr);
  });
  it('kisaSayiMetni EN = eski en-US kopya; TR = aynı rakam, TR ayraç ve harf (20.000 girdi)', () => {
    let tohum = 7;
    const rastgele = () => {
      tohum = (tohum * 48271) % 2147483647;
      return tohum / 2147483647;
    };
    const ENH = ['K', 'M', 'B', 'T'];
    const TRH = ['\u00A0B', '\u00A0Mn', '\u00A0Mr', '\u00A0Tn'];
    const fark: string[] = [];
    for (let i = 0; i < 20000; i++) {
      const v = Math.floor((rastgele() - 0.2) * Math.pow(10, Math.floor(rastgele() * 15))) / (rastgele() < 0.3 ? 100 : 1);
      const en = kisaSayiMetni(v, 'en');
      if (en !== eskiKisa(v)) fark.push(`${v}: ${en} ≠ ${eskiKisa(v)}`);
      const ek = ENH.find(h => en.endsWith(h));
      const bek = ek ? en.slice(0, -ek.length).replace('.', ',') + TRH[ENH.indexOf(ek)] : en.replace('.', ',');
      if (kisaSayiMetni(v, 'tr') !== bek) fark.push(`${v}/tr: ${kisaSayiMetni(v, 'tr')} ≠ ${bek}`);
      if (fark.length > 5) break;
    }
    expect(fark).toEqual([]);
  });
  it('tamSayiMetni: aşağı yuvarlar, gruplar; TR noktayla', () => {
    expect(tamSayiMetni(1500, 'en')).toBe('1,500');
    expect(tamSayiMetni(1500, 'tr')).toBe('1.500');
    expect(tamSayiMetni(1234567.9, 'tr')).toBe('1.234.567');
    expect(tamSayiMetni(-0.5, 'en')).toBe('-1');
    expect(tamSayiMetni(0, 'tr')).toBe('0');
    expect(tamSayiMetni(NaN, 'tr')).toBe('—');
  });
});
