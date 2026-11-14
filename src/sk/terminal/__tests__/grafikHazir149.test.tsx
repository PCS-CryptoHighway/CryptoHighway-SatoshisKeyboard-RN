/**
 * X149 — terminal grafiğinin hazır yarışı (Train R-B 573 emülatör bulgusunun terminaldeki eşi).
 *
 *  H1 Hazır yalnız sayfanın kendi `hazir` mesajından: WebView'e `onLoadStart` bağlı değil (yük altında Android bu
 *     olayı sayfanın mesajından SONRA verebilir; eskiden hazırı silip sayfayı verisiz ve görünmez bırakıyordu).
 *  H2 Hazırdan sonra kur + veri + çizgiler yazılır, sayfa görünür.
 *  H3 Sayfa yeniden yüklenirse (yeni `hazir`) kur + veri + çizgiler baştan yazılır.
 */
import React from 'react';
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet } from 'react-native';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'acik', isConnected: true, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));

import { SkTerminalGrafigi } from '../grafik/SkTerminalGrafigi';
import { beslemeSaati } from '../besleme';

const SAAT = Date.parse('2026-11-13T05:00:00.000Z');
const GECMIS = {
  mumlar: [
    { time: (SAAT - 120_000) / 1000, open: 82_990, high: 83_010, low: 82_980, close: 83_000 },
    { time: (SAAT - 60_000) / 1000, open: 83_000, high: 83_170, low: 82_995, close: 83_160 },
  ],
  kaynak: 'klines',
};

let r: ReactTestRenderer;
let enjekte: string[] = [];
const web = () => r.root.findAll(n => typeof n.props.onMessage === 'function' && n.props.source !== undefined)[0]!;
const hazir = () => act(() => web().props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'hazir' }) } }));
const komutlar = () => enjekte.map(j => j.match(/skGrafik\.(\w+)\(/)?.[1]);
const opaklik = () => StyleSheet.flatten(web().props.style)?.opacity ?? 1;

beforeEach(() => {
  jest.useFakeTimers({ now: SAAT });
  beslemeSaati.sifirla();
  enjekte = [];
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(['pazar', 'terminalMum', 'BTC', '1m'], GECMIS);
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
  act(() => r?.unmount());
  jest.useRealTimers();
});

describe('X149 terminal grafiği hazır yarışı', () => {
  it('H1 + H2 hazır yalnız sayfanın mesajı; ardından kur, veri, çizgiler; sayfa görünür', () => {
    expect(web().props.onLoadStart).toBeUndefined();
    expect(komutlar()).toStrictEqual([]);
    expect(opaklik()).toBe(0);
    hazir();
    expect(komutlar()).toStrictEqual(['kur', 'veri', 'cizgiler']);
    expect(opaklik()).toBeGreaterThan(0); // gizli değil (tiksiz testte OFFLINE solukluğu 0,4)
  });

  it('H3 yeniden yüklenen sayfa (yeni hazır) baştan kurulur', () => {
    hazir();
    enjekte = [];
    hazir();
    expect(komutlar()).toStrictEqual(['kur', 'veri', 'cizgiler']);
    expect(opaklik()).toBeGreaterThan(0); // gizli değil (tiksiz testte OFFLINE solukluğu 0,4)
  });
});
