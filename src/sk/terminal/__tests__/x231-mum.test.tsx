/**
 * X231 · KARAR 159 — SK Terminal grafiği gerçek 1 dk MUM (`/market/klines` 1m ×300 + canlı tik; web Terminal ve
 * prototip emsali). X229'un alan serisi ara adımdı: geri gelirse kırmızı.
 *
 *  S1 sayfa tek CandlestickSeries kurar (alan/çizgi serisi yok); yükselen `artis`, düşen `dusus`; gövde · kenar · fitil
 *  S2 seriye OHLC olduğu gibi yazılır (setData + canlı update)
 *  S3 görünür aralık (son 60) yalnız kuruluştan sonraki ilk dolu veride; dakikalık yeni veri kaydırmayı bozmaz
 *  S4 X221 eksen gizlemesi mum serisinde ölçer
 *  B1 bileşen: yükselen veri rengi, düşen zarar (X243); alan anahtarları yok
 *  B2 geçmiş `terminalMum` sorgusundan; yeni geçmiş yeniden KURMAZ, yalnız veri yazar
 *  B3 canlı tik yeni dakikayı açınca geçmiş bir kez yeniden istenir; aynı dakikanın tikleri istemez
 *  B4 bayat yanıt (Server klines önbelleği ≤ 30 sn) tikin açtığı dakikayı silmez (Train X148)
 *  K1 son görülen: oluşan son mum yaş vermez; son KAPANMIŞ mum ya da daha yeni tik (Train X150)
 *  İ1 istemci: klines sorgusu; bozuk satır atılır; uç düşerse `/market/chart`tan (dakika önceki kapanıştan açılır)
 *  İ2 sözleşme: Server `/market/klines` kimlik öncesi, 1m aralık, limit 300 ≤ üst sınır, mum alanları, Terminal coinleri
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { sinirliSpawnSync as spawnSync } from '../../../../tools/jest/altSurec';
import { kardesKaynak } from '../../../../tools/jest/kardesDepo';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'acik', isConnected: true, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));
const mockGetir = jest.fn();
jest.mock('../../../providers/Price/pazarIstemcisi', () => ({
  ...jest.requireActual('../../../providers/Price/pazarIstemcisi'),
  terminalMumlariGetir: (...a: unknown[]) => mockGetir(...a),
}));

import { GRAFIK_SAYFASI } from '../grafik/grafikSayfasi';
import { SkTerminalGrafigi } from '../grafik/SkTerminalGrafigi';
import { mumBirlestir, tikIsle } from '../grafik/cizgiler';
import { sonGorulenMum } from '../grafik/cevrimdisi';
import { beslemeSaati } from '../besleme';
import { rdl } from '../tema';
import { fiyatDeposu, type FiyatAni } from '../../../providers/Price/fiyatDeposu';
import {
  klinesCoz,
  noktalardanMumlar,
  TERMINAL_MUM_SAYISI,
} from '../../../providers/Price/pazarIstemcisi';

const gercek = jest.requireActual('../../../providers/Price/pazarIstemcisi') as typeof import('../../../providers/Price/pazarIstemcisi');

type Seri = { tur: string; secenek: Record<string, unknown>; veri: unknown[]; guncel: unknown[]; bicim: number };
const sayfaKos = () => {
  const seriler: Seri[] = [];
  const aralik: unknown[] = [];
  const seriYap = (tur: string) => (o: Record<string, unknown>) => {
    const s: Seri = { tur, secenek: { ...o }, veri: [], guncel: [], bicim: 0 };
    seriler.push(s);
    return {
      applyOptions: (x: Record<string, unknown>) => {
        if (x.priceFormat) s.bicim += 1;
        Object.assign(s.secenek, x);
      },
      setData: (d: unknown[]) => (s.veri = d),
      update: (m: unknown) => s.guncel.push(m),
      createPriceLine: () => ({}),
      removePriceLine: () => undefined,
      priceToCoordinate: (p: number) => 500 - p / 10,
      coordinateToPrice: (y: number) => (500 - y) * 10,
    };
  };
  const LC = {
    CrosshairMode: { Normal: 0 },
    version: () => '4.0.0',
    createChart: () => ({
      addCandlestickSeries: seriYap('mum'),
      addAreaSeries: seriYap('alan'),
      addLineSeries: seriYap('cizgi'),
      applyOptions: () => undefined,
      remove: () => undefined,
      priceScale: () => ({ applyOptions: () => undefined }),
      timeScale: () => ({ fitContent: () => aralik.push('fit'), setVisibleLogicalRange: (x: unknown) => aralik.push(x) }),
    }),
  };
  const kareler: Array<() => void> = [];
  const pencere: Record<string, any> = { LightweightCharts: LC };
  const betik = [...GRAFIK_SAYFASI.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'ResizeObserver', 'requestAnimationFrame', betik)(
    pencere,
    { getElementById: () => ({ clientWidth: 300, clientHeight: 240 }) },
    class {
      observe() {}
    },
    (f: () => void) => kareler.push(f),
  );
  const kareleriBosalt = () => {
    while (kareler.length) kareler.shift()!();
  };
  return { api: pencere.skGrafik as Record<string, (...a: unknown[]) => void>, seriler, aralik, kareleriBosalt };
};
const AYAR = { arkaPlan: 'Z', yazi: 'Y', izgara: 'I', arti: 'A', artis: 'V', dusus: 'K', yaziTipi: 'F', yaziBoyu: 10, yerel: 'en-US' };
const ohlc = (time: number, open: number, high: number, low: number, close: number) => ({ time, open, high, low, close });
const dizi = (n: number, t0 = 60) => Array.from({ length: n }, (_, i) => ohlc(t0 + i * 60, 100 + i, 102 + i, 99 + i, 101 + i));

describe('X231 sayfa: mum serisi', () => {
  it('S1 tek CandlestickSeries; artis/dusus gövde · kenar · fitil; alan serisi yok', () => {
    const { api, seriler } = sayfaKos();
    api.kur(AYAR);
    expect(seriler.map(s => s.tur)).toStrictEqual(['mum']);
    const o = seriler[0].secenek;
    expect([o.upColor, o.borderUpColor, o.wickUpColor, o.downColor, o.borderDownColor, o.wickDownColor]).toStrictEqual(['V', 'V', 'V', 'K', 'K', 'K']);
  });

  it('S2 OHLC olduğu gibi yazılır (setData + update)', () => {
    const { api, seriler } = sayfaKos();
    api.kur(AYAR);
    const d = [ohlc(60, 83_000, 83_050, 82_950, 83_010), ohlc(120, 83_010, 83_200, 83_005, 83_160)];
    api.veri(d);
    expect(seriler[0].veri).toStrictEqual(d);
    api.guncelle(ohlc(180, 83_160, 83_190, 83_150, 83_171.25));
    expect(seriler[0].guncel).toStrictEqual([ohlc(180, 83_160, 83_190, 83_150, 83_171.25)]);
  });

  it('S3 görünür aralık yalnız ilk dolu veride; yeniden kuruluş sıfırlar', () => {
    const { api, aralik } = sayfaKos();
    api.kur(AYAR);
    api.veri([]);
    expect(aralik).toStrictEqual([]);
    api.veri(dizi(TERMINAL_MUM_SAYISI));
    expect(aralik).toStrictEqual([{ from: 240, to: 304 }]);
    api.veri(dizi(TERMINAL_MUM_SAYISI, 120));
    expect(aralik).toHaveLength(1);
    api.kur(AYAR);
    api.veri(dizi(10));
    expect(aralik).toStrictEqual([{ from: 240, to: 304 }, 'fit']);
  });

  it('S4 X221 eksen gizlemesi mum serisinde ölçer', () => {
    const { api, seriler, kareleriBosalt } = sayfaKos();
    api.kur(AYAR);
    api.veri([ohlc(60, 2_990, 3_010, 2_985, 3_000), ohlc(120, 3_000, 3_006, 2_999, 3_004)]);
    const once = seriler[0].bicim;
    kareleriBosalt();
    expect(seriler[0].bicim).toBe(once + 1);
  });

  it('S5 kaynak: terminal sayfasında alan serisi kurulmaz', () => {
    const s = fs.readFileSync(path.join(__dirname, '../grafik/grafikSayfasi.ts'), 'utf8');
    expect(s).not.toMatch(/addAreaSeries|addLineSeries/);
    expect(s).toMatch(/addCandlestickSeries/);
  });
});

describe('X231 bileşen', () => {
  let r: ReactTestRenderer;
  let qc: QueryClient;
  let enjekte: string[];
  let tik: ((a: FiyatAni) => void) | null;
  const SAAT = Date.parse('2026-11-14T05:00:30.000Z');
  const DK = Math.floor(SAAT / 60_000) * 60; // içinde bulunulan dakikanın açılışı (sn)

  const komutlar = () => enjekte.map(j => j.match(/skGrafik\.(\w+)\(/)?.[1]);
  const sonVeri = () => {
    const v = [...enjekte].reverse().find(j => j.startsWith('window.skGrafik.veri('))!;
    return JSON.parse(v.slice('window.skGrafik.veri('.length, v.lastIndexOf(')')));
  };
  const ani = (fiyat: number, zaman: number): FiyatAni => ({ durum: 'LIVE', fiyat, zaman } as FiyatAni);

  beforeEach(async () => {
    jest.useFakeTimers({ now: SAAT });
    beslemeSaati.sifirla();
    enjekte = [];
    tik = null;
    mockGetir.mockReset();
    mockGetir.mockResolvedValue({ mumlar: [ohlc(DK - 120, 83_000, 83_020, 82_990, 83_010), ohlc(DK - 60, 83_010, 83_090, 83_000, 83_080), ohlc(DK, 83_080, 83_100, 83_070, 83_095)], kaynak: 'klines' });
    jest.spyOn(fiyatDeposu, 'abone').mockImplementation((_s, fn) => {
      tik = fn;
      return () => {};
    });
    qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    await act(async () => {
      r = TestRenderer.create(
        <QueryClientProvider client={qc}>
          <SkTerminalGrafigi sembol="BTC" cizgiler={[]} />
        </QueryClientProvider>,
        { createNodeMock: () => ({ injectJavaScript: (js: string) => enjekte.push(js) }) },
      );
    });
    const web = r.root.findAll(n => typeof n.props.onMessage === 'function' && n.props.source !== undefined)[0]!;
    await act(async () => web.props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'hazir' }) } }));
  });
  afterEach(() => {
    act(() => r.unmount());
    qc.clear();
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('B1 yükselen veri rengi, düşen zarar (X243); alan anahtarları yok', () => {
    const kur = enjekte.find(j => j.startsWith('window.skGrafik.kur('))!;
    const ayar = JSON.parse(kur.slice('window.skGrafik.kur('.length, kur.lastIndexOf(')')));
    const t = rdl();
    expect([ayar.artis, ayar.dusus]).toStrictEqual([t.veri, t.zarar]);
    expect(Object.keys(ayar)).not.toEqual(expect.arrayContaining(['alanUst']));
    expect(ayar).not.toHaveProperty('cizgi');
  });

  it('B2 geçmiş terminalMum sorgusundan (BTC, gerçek OHLC); yeni geçmiş yeniden kurmaz', async () => {
    expect(mockGetir).toHaveBeenCalledWith('BTC');
    expect(sonVeri()).toStrictEqual([ohlc(DK - 120, 83_000, 83_020, 82_990, 83_010), ohlc(DK - 60, 83_010, 83_090, 83_000, 83_080), ohlc(DK, 83_080, 83_100, 83_070, 83_095)]);
    const kurSayisi = komutlar().filter(k => k === 'kur').length;
    await act(async () => {
      qc.setQueryData(['pazar', 'terminalMum', 'BTC', '1m'], { mumlar: [ohlc(DK - 60, 1, 2, 0.5, 1.5), ohlc(DK, 1.5, 3, 1, 2)], kaynak: 'klines' });
      jest.advanceTimersByTime(1); // react-query bildirimi (notifyManager setTimeout 0)
    });
    expect(komutlar().filter(k => k === 'kur').length).toBe(kurSayisi);
    expect(sonVeri()).toStrictEqual([ohlc(DK - 60, 1, 2, 0.5, 1.5), ohlc(DK, 1.5, 3, 1, 2)]);
  });

  it('B3 yeni dakikayı açan tik geçmişi bir kez yeniden ister; aynı dakika istemez', async () => {
    const once = mockGetir.mock.calls.length;
    await act(async () => tik!(ani(83_096, SAAT + 10_000)));
    expect(mockGetir.mock.calls.length).toBe(once);
    await act(async () => tik!(ani(83_120, (DK + 60) * 1000 + 1_000)));
    await act(async () => tik!(ani(83_125, (DK + 60) * 1000 + 2_000)));
    expect(mockGetir.mock.calls.length).toBe(once + 1);
  });

  it('B4 bayat yanıt tikin açtığı dakikayı silmez', async () => {
    await act(async () => tik!(ani(83_120, (DK + 60) * 1000 + 1_000)));
    // Server önbelleği yeni dakikayı henüz görmüyor: aynı (bayat) yanıt döner.
    await act(async () => {
      qc.setQueryData(['pazar', 'terminalMum', 'BTC', '1m'], { mumlar: [ohlc(DK - 60, 83_010, 83_090, 83_000, 83_080), ohlc(DK, 83_080, 83_100, 83_070, 83_095)], kaynak: 'klines' });
      jest.advanceTimersByTime(1); // react-query bildirimi (notifyManager setTimeout 0)
    });
    const v = sonVeri();
    expect(v[v.length - 1]).toStrictEqual(ohlc(DK + 60, 83_120, 83_120, 83_120, 83_120));
  });
});

describe('X231 saf kurallar', () => {
  it('B4 mumBirlestir: yerel yeni mum eklenir, aynı dakikada fitil genişler, kapanış yerelin; pencere n', () => {
    const yerel = [ohlc(60, 1, 5, 1, 4), ohlc(120, 4, 9, 3, 8)];
    const bayat = [ohlc(0, 1, 2, 1, 1), ohlc(60, 1, 4, 0.5, 3)];
    expect(mumBirlestir(yerel, bayat, 10)).toStrictEqual([ohlc(0, 1, 2, 1, 1), ohlc(60, 1, 5, 0.5, 4), ohlc(120, 4, 9, 3, 8)]);
    expect(mumBirlestir(yerel, bayat, 2)).toStrictEqual([ohlc(60, 1, 5, 0.5, 4), ohlc(120, 4, 9, 3, 8)]);
    // Taze yanıt (yerelden yeni değil): sunucunun kesin değeri aynen
    const taze = [ohlc(60, 1, 6, 0.9, 4.5), ohlc(120, 4.5, 8.5, 3.5, 7)];
    expect(mumBirlestir(yerel, taze, 10)).toStrictEqual(taze);
    expect(mumBirlestir(yerel, [], 10)).toStrictEqual(yerel);
  });

  it('tikIsle pencereyi 300 mumda tutar', () => {
    const m = dizi(TERMINAL_MUM_SAYISI);
    tikIsle(m, (m[m.length - 1].time + 60) * 1000, 5, TERMINAL_MUM_SAYISI);
    expect(m).toHaveLength(TERMINAL_MUM_SAYISI);
  });

  it('K1 son görülen: oluşan mum yaş vermez; son kapanmış mum ya da daha yeni tik', () => {
    const simdi = 10_000_000;
    const t = Math.floor(simdi / 60_000) * 60;
    const yanit = [ohlc(t - 120, 1, 1, 1, 10), ohlc(t - 60, 1, 1, 1, 20), ohlc(t, 1, 1, 1, 30)];
    expect(sonGorulenMum(null, yanit, simdi)).toStrictEqual({ fiyat: 20, zaman: t * 1000 });
    expect(sonGorulenMum({ fiyat: 31, zaman: t * 1000 + 5 }, yanit, simdi)).toStrictEqual({ fiyat: 31, zaman: t * 1000 + 5 });
    expect(sonGorulenMum(null, [ohlc(t, 1, 1, 1, 30)], simdi)).toBeNull();
  });
});

describe('X231 istemci', () => {
  const yanit = (govde: unknown, ok = true, status = 200) => ({ ok, status, json: async () => govde });
  const kline = (openTime: number, o: number, h: number, l: number, c: number) => ({ openTime, open: o, high: h, low: l, close: c, volume: 1, closeTime: openTime + 59_999 });

  it('İ1 klines: sorgu 1m ×300; OHLC aynen; bozuk/tekrarlı satır atılır', async () => {
    const cagrilar: string[] = [];
    const getir = (async (u: string) => {
      cagrilar.push(u);
      return yanit({ data: { candles: [kline(60_000, 1, 3, 0.5, 2), { openTime: 'x' }, kline(60_000, 9, 9, 9, 9), kline(120_000, 2, 4, 1.5, 3)] } });
    }) as unknown as typeof fetch;
    const g = await gercek.terminalMumlariGetir('btcusdt', getir, 'http://yerel:3000/');
    expect(cagrilar).toStrictEqual(['http://yerel:3000/market/klines?symbol=BTC&interval=1m&limit=300']);
    expect(g).toStrictEqual({ mumlar: [ohlc(60, 1, 3, 0.5, 2), ohlc(120, 2, 4, 1.5, 3)], kaynak: 'klines' });
    expect(klinesCoz(null)).toStrictEqual([]);
  });

  it('İ1 klines düşerse (503) /market/chart; dakika önceki kapanıştan açılır; ikisi de düşerse ilk hata', async () => {
    const cagrilar: string[] = [];
    const getir = (async (u: string) => {
      cagrilar.push(u);
      return u.includes('/klines') ? yanit({ code: 'KLINES_OFFLINE' }, false, 503) : yanit({ data: [[60_000, 10], [61_000, 12], [120_000, 11]] });
    }) as unknown as typeof fetch;
    const g = await gercek.terminalMumlariGetir('BTC', getir, 'http://yerel:3000');
    expect(cagrilar[1]).toBe('http://yerel:3000/market/chart?symbol=BTC&interval=1m');
    expect(g).toStrictEqual({ mumlar: [ohlc(60, 10, 12, 10, 12), ohlc(120, 12, 12, 11, 11)], kaynak: 'chart' });
    expect(noktalardanMumlar([])).toStrictEqual([]);
    const ikisiDe = (async (u: string) => yanit({}, false, u.includes('/klines') ? 503 : 500)) as unknown as typeof fetch;
    await expect(gercek.terminalMumlariGetir('BTC', ikisiDe, 'http://yerel:3000')).rejects.toThrow('HTTP 503');
  });
});

const SERVER = kardesKaynak('Server');
const serverVar = spawnSync('git', ['-C', SERVER.kok, 'rev-parse', '--git-dir']).status === 0;
const goster = (yol: string) => {
  const r = spawnSync('git', ['-C', SERVER.kok, 'show', `${SERVER.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`Server ${SERVER.ref}:${yol} okunamadı`);
  return r.stdout;
};
(serverVar ? describe : describe.skip)(`X231 Server sözleşmesi${serverVar ? '' : ' — ⚪ ölçülemedi (Server yok)'}`, () => {
  it('İ2 /market/klines kimlik öncesi; 1m; limit 300 ≤ üst sınır; mum alanları; Terminal coinleri ilan edilmiş', () => {
    const app = goster('src/app.ts');
    const klinesMount = app.indexOf("app.use('/market', marketKlinesRouter)");
    expect(klinesMount).toBeGreaterThan(0);
    expect(klinesMount).toBeLessThan(app.indexOf('app.use(authenticator);'));
    expect(goster('src/features/market/klines.route.ts')).toMatch(/router\.get\(\s*'\/klines'/);
    const sema = goster('src/features/market/klines.schema.ts');
    expect(sema).toMatch(/'1m':/);
    const ust = Number(sema.match(/KLINE_LIMIT_UST = (\d+)/)?.[1]);
    expect(TERMINAL_MUM_SAYISI).toBeLessThanOrEqual(ust);
    const servis = goster('src/features/market/klines.service.ts');
    const mumAlanlari = servis.match(/export interface Mum \{([\s\S]*?)\n\}/)?.[1] ?? '';
    for (const a of ['openTime', 'open', 'high', 'low', 'close', 'closeTime']) expect(mumAlanlari).toMatch(new RegExp(`\\b${a}: number;`));
    expect(servis).toMatch(/candles: Mum\[\]/);
    const coinler = goster('src/features/market/coin-kapsami.ts').match(/ILAN_EDILEN_COINLER = \[([^\]]*)\]/)?.[1] ?? '';
    for (const c of ['BTC', 'ETH', 'SOL']) expect(coinler).toContain(`'${c}'`);
  });
});
