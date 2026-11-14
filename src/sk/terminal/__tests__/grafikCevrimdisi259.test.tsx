/**
 * Blok 259 · DERSLER KARAR 97 — RN SK grafiği OFFLINE'da dürüst katman (iOS 258 / web `PriceChart.tsx` emsali).
 *
 *  G1 OFFLINE + son tik varken grafiğin üstünde tek satır: "OFFLINE · last seen $X · <yaş> ago" (TR "ÇEVRİMDIŞI ·
 *     son görülen $X · <yaş> önce"); yaş web `ago` kalıbı (42s · 7m · 31h 05m / 42 sn · 7 dk · 31 sa 05 dk).
 *  G2 WS tiki hiç gelmediyse "son görülen" grafiğin son KAPANMIŞ mumundan (X231 geçmiş `/market/klines`; oluşan son
 *     mumun yaşı bilinmez, Train X150), kapanış anıyla.
 *  G3 ne tik ne nokta: "OFFLINE · no live price" (iOS `sk.terminal.grafik.canliYok`), uydurma fiyat yok.
 *  G4 OFFLINE'da eski veri soluk (WebView opaklığı < 1); LIVE'da katman yok, soluk yok.
 *  G5 iz kodu (KARAR 13, FK6JTC1W) grafikte tek başına görünmez.
 */
import React from 'react';
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet } from 'react-native';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'acik', isConnected: true, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));

import i18next from 'i18next';
import { SkTerminalGrafigi } from '../grafik/SkTerminalGrafigi';
import { beslemeSaati } from '../besleme';
import { yasYazisi, sonGercekNokta, cevrimdisiSatiri } from '../grafik/cevrimdisi';

const SAAT = Date.parse('2026-10-15T05:00:00.000Z');
const dil = (d: 'en' | 'tr') => {
  (i18next as unknown as { language: string }).language = d;
};

let r: ReactTestRenderer;
/** Tek fiyatlı 1 dk mum (açılış saniyesi `t`). */
const mum = (t: number, f: number) => ({ time: t, open: f, high: f, low: f, close: f });
const ciz = (gecmis: Array<ReturnType<typeof mum>>) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(['pazar', 'terminalMum', 'BTC', '1m'], { mumlar: gecmis, kaynak: 'klines' });
  act(() => {
    r = TestRenderer.create(
      <QueryClientProvider client={qc}>
        <SkTerminalGrafigi sembol="BTC" cizgiler={[]} />
      </QueryClientProvider>,
    );
  });
  // Grafik sayfası yüklendi (WebView "hazir" mesajı); öncesi opaklık 0'dır, soluk ölçülmez.
  act(() => web().props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'hazir' }) } }));
};
const metin = () =>
  r.root
    .findAll(n => typeof n.props.children === 'string' || typeof n.props.children === 'number')
    .map(n => String(n.props.children))
    .join(' | ');
const web = () => r.root.findAll(n => typeof n.props.onMessage === 'function' && n.props.source !== undefined)[0]!;
const webOpakligi = () => StyleSheet.flatten(web().props.style)?.opacity ?? 1;

beforeEach(() => {
  jest.useFakeTimers({ now: SAAT });
  beslemeSaati.sifirla();
  dil('en');
});
afterEach(() => {
  act(() => r?.unmount());
  jest.useRealTimers();
});

describe('yaş yazısı (web ago kalıbı)', () => {
  it('EN 42s · 7m · 31h 05m', () => {
    expect(yasYazisi(42_000)).toBe('42s');
    expect(yasYazisi(7 * 60_000 + 5_000)).toBe('7m');
    expect(yasYazisi((31 * 60 + 5) * 60_000)).toBe('31h 05m');
  });
  it('TR 42 sn · 7 dk · 31 sa 05 dk', () => {
    dil('tr');
    expect(yasYazisi(42_000)).toBe('42 sn');
    expect(yasYazisi(7 * 60_000)).toBe('7 dk');
    expect(yasYazisi((31 * 60 + 5) * 60_000)).toBe('31 sa 05 dk');
  });
});

describe('son gerçek nokta', () => {
  it('tik ile geçmişin yenisi; ikisi de yoksa null', () => {
    const gecmis = [{ time: (SAAT - 3_600_000) / 1000, value: 83_000 }, { time: (SAAT - 120_000) / 1000, value: 83_160 }];
    expect(sonGercekNokta(null, gecmis)).toEqual({ fiyat: 83_160, zaman: SAAT - 120_000 });
    expect(sonGercekNokta({ fiyat: 83_200, zaman: SAAT - 30_000 }, gecmis)).toEqual({ fiyat: 83_200, zaman: SAAT - 30_000 });
    expect(sonGercekNokta({ fiyat: 82_000, zaman: SAAT - 7_200_000 }, gecmis)).toEqual({ fiyat: 83_160, zaman: SAAT - 120_000 });
    expect(sonGercekNokta(null, [])).toBeNull();
  });
  it('satır: nokta varken fiyat + yaş, yokken canlı fiyat yok', () => {
    expect(cevrimdisiSatiri({ fiyat: 83_160, zaman: SAAT - (31 * 60 + 5) * 60_000 }, SAAT)).toBe('OFFLINE · last seen $83,160.00 · 31h 05m ago');
    expect(cevrimdisiSatiri(null, SAAT)).toBe('OFFLINE · no live price');
  });
});

describe('SkTerminalGrafigi OFFLINE katmanı', () => {
  it('G1 son tikten: fiyat + yaş, EN ve TR; eski veri soluk', () => {
    beslemeSaati.soketDegisti('acik', SAAT - 200_000);
    beslemeSaati.tik('BTC', 83_160, SAAT - 90_000);
    ciz([]);
    expect(metin()).toContain('OFFLINE · last seen $83,160.00 · 1m ago');
    expect(webOpakligi()).toBeLessThan(1);
    act(() => r.unmount());
    dil('tr');
    ciz([]);
    expect(metin()).toContain('ÇEVRİMDIŞI · son görülen $83.160,00 · 1 dk önce');
  });

  it('G2 tik yoksa grafiğin son KAPANMIŞ mumundan (oluşan mum yaş vermez)', () => {
    beslemeSaati.soketDegisti('kapali', SAAT);
    const kapanis = (SAAT - (31 * 60 + 5) * 60_000) / 1000;
    ciz([mum(kapanis - 60, 83_160), mum(kapanis, 83_175)]);
    expect(metin()).toContain('OFFLINE · last seen $83,160.00 · 31h 05m ago');
    expect(webOpakligi()).toBeLessThan(1);
  });

  it('G3 ne tik ne nokta: canlı fiyat yok, uydurma fiyat yok', () => {
    beslemeSaati.soketDegisti('kapali', SAAT);
    ciz([]);
    expect(metin()).not.toMatch(/\$\d/);
    expect(metin()).toContain('OFFLINE · no live price');
  });

  it('G4 LIVE: katman yok, soluk yok', () => {
    beslemeSaati.soketDegisti('acik', SAAT - 1_000);
    beslemeSaati.tik('BTC', 83_160, SAAT - 1_000);
    ciz([mum((SAAT - 60_000) / 1000, 83_100)]);
    expect(metin()).not.toMatch(/OFFLINE|last seen/);
    expect(webOpakligi()).toBe(1);
  });

  it('G5 iz kodu grafikte tek başına yok', () => {
    beslemeSaati.soketDegisti('kapali', SAAT);
    ciz([]);
    expect(JSON.stringify(r.toJSON())).not.toContain('FK6JTC1W');
  });
});
