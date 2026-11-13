/**
 * X229 — Terminal grafiği ALAN serisi (iOS `TradingChart.seriTuru = .alan`, Terminal varsayılanı).
 * `/market/chart` dakikada tek nokta verir; mumla çizilince geçmiş mumlar O = H = L = C (gövdesiz çizgi) oluyordu.
 *
 *  A1 sayfa tek AreaSeries kurar, mum serisi kurmaz; çizgi `ayar.cizgi`, kalınlık 2, dolgu `alanUst` → `alanAlt`
 *  A2 seriye yalnız kapanış yazılır (`{time, value}`; iOS `AreaData(value: close)`) — setData ve canlı update
 *  A3 bileşen iOS rollerini verir: çizgi = veri rengi, dolgu üst = veri α 0.3, alt = veri α 0 (yeşil, kor yok)
 *  A4 X221 eksen gizlemesi alan serisinde de ölçer (kare kuyruğu boşalınca seriye yeni biçim yazılır)
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'acik', isConnected: true, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));

import { GRAFIK_SAYFASI } from '../grafik/grafikSayfasi';
import { SkTerminalGrafigi } from '../grafik/SkTerminalGrafigi';
import { beslemeSaati } from '../besleme';
import { rdl } from '../tema';
import { withAlpha } from '../bilesen/temel';

type Seri = { tur: string; secenek: Record<string, unknown>; veri: unknown[]; guncel: unknown[]; bicim: number };
const sayfaKos = () => {
  const seriler: Seri[] = [];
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
      // 18 px ≈ eksen etiketi; yakın yuvarlak sayılar gizlenir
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
      timeScale: () => ({ fitContent: () => undefined, setVisibleLogicalRange: () => undefined }),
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
  return { api: pencere.skGrafik as Record<string, (...a: unknown[]) => void>, seriler, kareleriBosalt };
};
const AYAR = { arkaPlan: 'Z', yazi: 'Y', izgara: 'I', arti: 'A', artis: 'V', cizgi: 'C', alanUst: 'U', alanAlt: 'L', yaziTipi: 'F', yaziBoyu: 10, yerel: 'en-US' };
const mum = (time: number, close: number) => ({ time, open: close, high: close, low: close, close });

describe('X229 Terminal grafiği alan serisi (iOS `.alan` paritesi)', () => {
  it('A1 tek AreaSeries; çizgi, kalınlık 2, dolgu üst → alt; mum serisi yok', () => {
    const { api, seriler } = sayfaKos();
    api.kur(AYAR);
    expect(seriler.map(s => s.tur)).toStrictEqual(['alan']);
    const { lineColor, topColor, bottomColor, lineWidth } = seriler[0].secenek;
    expect({ lineColor, topColor, bottomColor, lineWidth }).toStrictEqual({ lineColor: 'C', topColor: 'U', bottomColor: 'L', lineWidth: 2 });
  });

  it('A2 seriye yalnız kapanış yazılır (setData + canlı update)', () => {
    const { api, seriler } = sayfaKos();
    api.kur(AYAR);
    api.veri([mum(60, 83_000), mum(120, 83_160.5)]);
    expect(seriler[0].veri).toStrictEqual([
      { time: 60, value: 83_000 },
      { time: 120, value: 83_160.5 },
    ]);
    api.guncelle({ time: 180, open: 83_160.5, high: 83_190, low: 83_150, close: 83_171.25 });
    expect(seriler[0].guncel).toStrictEqual([{ time: 180, value: 83_171.25 }]);
  });

  it('A4 X221 eksen gizlemesi alan serisinde ölçer', () => {
    const { api, seriler, kareleriBosalt } = sayfaKos();
    api.kur(AYAR);
    api.veri([mum(60, 3_000), mum(120, 3_004)]);
    const once = seriler[0].bicim;
    kareleriBosalt();
    expect(seriler[0].bicim).toBe(once + 1);
  });
});

describe('X229 bileşen renk rolleri', () => {
  let r: ReactTestRenderer;
  let qc: QueryClient;
  const enjekte: string[] = [];
  beforeEach(() => {
    beslemeSaati.sifirla();
    // gcTime ∞: react-query'nin 5 dk'lık çöp zamanlayıcısı jest'i açık tutmasın (kok.test emsali).
    qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    qc.setQueryData(['pazar', 'chart', 'BTC', '1m'], [{ time: 60, value: 83_000 }]);
    act(() => {
      r = TestRenderer.create(
        <QueryClientProvider client={qc}>
          <SkTerminalGrafigi sembol="BTC" cizgiler={[]} />
        </QueryClientProvider>,
        { createNodeMock: () => ({ injectJavaScript: (js: string) => enjekte.push(js) }) },
      );
    });
  });
  afterEach(() => {
    act(() => r.unmount());
    qc.clear();
  });

  it('A3 çizgi veri rengi, dolgu α 0.3 → 0; kor (düşen mum rengi) yok', () => {
    const web = r.root.findAll(n => typeof n.props.onMessage === 'function' && n.props.source !== undefined)[0]!;
    act(() => web.props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'hazir' }) } }));
    const kur = enjekte.find(j => j.startsWith('window.skGrafik.kur('))!;
    const ayar = JSON.parse(kur.slice('window.skGrafik.kur('.length, kur.lastIndexOf(')')));
    const t = rdl();
    expect([ayar.cizgi, ayar.alanUst, ayar.alanAlt]).toStrictEqual([t.veri, withAlpha(t.veri, 0.3), withAlpha(t.veri, 0)]);
    expect(Object.values(ayar)).not.toContain(t.kor);
  });

  it('A5 kaynak: terminal sayfasında mum serisi kurulmaz', () => {
    const s = fs.readFileSync(path.join(__dirname, '../grafik/grafikSayfasi.ts'), 'utf8');
    expect(s).not.toMatch(/addCandlestickSeries/);
  });
});
