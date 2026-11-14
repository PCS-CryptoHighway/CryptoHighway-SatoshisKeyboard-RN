/**
 * X243 · X240 — SK Terminal grafiği rol ve OFFLINE satırı (iOS origin/sk `SKFiyatGrafigi.swift` paritesi).
 *
 *  R1 düşen mum ZARAR rolü (KARAR 142 «yükselen veri, düşen zarar»): kur ayarı `dusus = r.zarar`, kor yok
 *  R2 aynı rol iki grafikte: Train grafiği düşen mumu `renkler(…, r.zarar, …)`dan alır; Terminal de zarar
 *  R3 iOS Terminal aynı rolü okur (`SKTrainGrafikSunum.renkler(… zarar: SKTemaHex.zarar …)`, kaynak, kardeş depo)
 *  S1 OFFLINE satırı sol üstte (iOS `.overlay(alignment: .topLeading)`, 8 pt içeride); ortalanmaz — sağdaki
 *     TP / giriş etiketlerinin üstüne binmez
 *  S2 satır zemin kapsülünde (iOS `Color.rdlZemin.opacity(0.92)`, `Capsule()`; Train `SATIR_ZEMINI`)
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet } from 'react-native';
import { sinirliSpawnSync as spawnSync } from '../../../../tools/jest/altSurec';
import { kardesKaynak } from '../../../../tools/jest/kardesDepo';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'acik', isConnected: true, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));

import { SkTerminalGrafigi } from '../grafik/SkTerminalGrafigi';
import { beslemeSaati } from '../besleme';
import { rdl } from '../tema';
import { withAlpha } from '../bilesen/temel';
import { SATIR_ZEMINI } from '../../ekranlar/train/grafik/sunum';

const SAAT = Date.parse('2026-11-14T05:00:30.000Z');
let r: ReactTestRenderer;
let qc: QueryClient;
let enjekte: string[];

beforeEach(() => {
  jest.useFakeTimers({ now: SAAT });
  beslemeSaati.sifirla();
  enjekte = [];
  qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const t = Math.floor(SAAT / 60_000) * 60;
  const m = (s: number, f: number) => ({ time: s, open: f, high: f, low: f, close: f });
  qc.setQueryData(['pazar', 'terminalMum', 'BTC', '1m'], { mumlar: [m(t - 120, 83_000), m(t - 60, 83_160), m(t, 83_170)], kaynak: 'klines' });
  beslemeSaati.soketDegisti('kapali', SAAT);
  act(() => {
    r = TestRenderer.create(
      <QueryClientProvider client={qc}>
        <SkTerminalGrafigi sembol="BTC" cizgiler={[]} />
      </QueryClientProvider>,
      { createNodeMock: () => ({ injectJavaScript: (js: string) => enjekte.push(js) }) },
    );
  });
  const web = r.root.findAll(n => typeof n.props.onMessage === 'function' && n.props.source !== undefined)[0]!;
  act(() => web.props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'hazir' }) } }));
});
afterEach(() => {
  act(() => r.unmount());
  qc.clear();
  jest.useRealTimers();
});

describe('X243 düşen mum rolü', () => {
  it('R1 kur ayarı: dusus = zarar, kor yok', () => {
    const kur = enjekte.find(j => j.startsWith('window.skGrafik.kur('))!;
    const ayar = JSON.parse(kur.slice('window.skGrafik.kur('.length, kur.lastIndexOf(')')));
    const t = rdl();
    expect(ayar.dusus).toBe(t.zarar);
    expect(Object.values(ayar)).not.toContain(t.kor);
  });

  it('R2 Train grafiği de düşeni zarardan alır (aynı rol)', () => {
    const train = fs.readFileSync(path.join(__dirname, '../../ekranlar/train/grafik/TrainGrafigi.tsx'), 'utf8');
    expect(train).toMatch(/const mumRengi = renkler\(cevrimdisi, r\.veri, r\.zarar, solukRenk\);/);
    const terminal = fs.readFileSync(path.join(__dirname, '../grafik/SkTerminalGrafigi.tsx'), 'utf8');
    expect(terminal).toMatch(/dusus: r\.zarar,/);
    expect(terminal).not.toMatch(/r\.kor\b/);
  });
});

const IOS = kardesKaynak('IOS');
const iosSwift = (() => {
  const s = spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/SK/Terminal/SKFiyatGrafigi.swift`], { encoding: 'utf8' });
  return s.status === 0 ? s.stdout : null;
})();
const iosMum = iosSwift !== null && /seriTuru: kaynak == \.mum/.test(iosSwift);
(iosMum ? it : it.skip)(`R3 iOS Terminal mum rengi aynı rolden${iosMum ? '' : ' — ⚪ ölçülemedi (iOS ref Terminal mumundan eski)'}`, () => {
  expect(iosSwift).toMatch(/SKTrainGrafikSunum\.renkler\(cevrimdisi: cevrimdisi, veri: SKTemaHex\.veri, zarar: SKTemaHex\.zarar/);
  expect(iosSwift).toMatch(/\.overlay\(alignment: \.topLeading\)/);
});

describe('X240 OFFLINE satırı', () => {
  it('S1 sol üstte, 8 pt içeride; ortalanmaz', () => {
    const k = r.root.findAll(n => n.props.testID === 'sk-terminal-grafik-cevrimdisi' && typeof n.type === 'string')[0]!;
    const st = StyleSheet.flatten(k.props.style);
    expect({ left: st.left, top: st.top, padding: st.padding, alignItems: st.alignItems }).toStrictEqual({ left: 0, top: 0, padding: 8, alignItems: 'flex-start' });
    expect(st.justifyContent).toBeUndefined();
    expect(st.right).toBeUndefined();
    expect(st.bottom).toBeUndefined();
  });

  it('S2 zemin kapsülü (zemin %92, kapsül)', () => {
    const k = r.root.findAll(n => n.props.testID === 'sk-terminal-grafik-cevrimdisi' && typeof n.type === 'string')[0]!;
    const kapsul = k.children[0] as ReactTestRenderer['root'];
    const st = StyleSheet.flatten(kapsul.props.style);
    expect(st.backgroundColor).toBe(withAlpha(rdl().zemin, SATIR_ZEMINI));
    expect([st.paddingHorizontal, st.paddingVertical, st.borderRadius]).toStrictEqual([8, 4, 999]);
  });
});
