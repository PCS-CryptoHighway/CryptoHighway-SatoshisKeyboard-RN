/**
 * X114-D4-5 · düşen vuruş beyanı oyun ekranında (iOS `lfaOutboxDrops` → `realizePop`, 20.40).
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import type { WSMessageIn, WSMessageOut } from '../../../../providers/WebSocketProvider/types';

let mockDil = 'en';
jest.mock('../../../kabuk/dil', () => {
  const gercek = jest.requireActual('../../../kabuk/dil');
  return { ...gercek, skDil: () => mockDil };
});

import { lfaSoketKopru } from '../../../../store/LFA/lfaSoket';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { LfaOyunEkrani } from '../LfaOyunEkrani';
import { DUSEN_TUTUS_MS } from '../DusenVurusSatiri';
// Blok 563: ekranın lento şeridi mod kartını (gezinme kancası) taşır; testte gezinme kabı yok.
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), dispatch: jest.fn() }),
  useIsFocused: () => true,
}));


const soket = () => {
  const baglanti = new Set<(v: boolean) => void>();
  let acik = false;
  return {
    ac: () => {
      acik = true;
      baglanti.forEach(f => f(true));
    },
    ws: {
      sendMessage: (_m: WSMessageOut) => acik,
      subscribeMessages: (_f: (m: WSMessageIn) => void) => () => {},
      baglantiDinle: (f: (v: boolean) => void) => {
        f(acik);
        baglanti.add(f);
        return () => {
          baglanti.delete(f);
        };
      },
    },
  };
};
const tepki = { cuzdaniBayatlat: () => {}, kutla: () => {}, reddet: () => {}, omegatsuBitti: () => {} };

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(Math, 'random').mockReturnValue(0.5);
  useLFAStore.getState().resetGame();
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  mockDil = 'en';
});

const senaryo = (vurus: number) => {
  const s = soket();
  const birak = lfaSoketKopru(s.ws, tepki);
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<LfaOyunEkrani />); });
  for (let i = 0; i < vurus; i++) useLFAStore.getState().sendNormal();
  act(() => { jest.advanceTimersByTime(26_000); });
  act(() => { s.ac(); });
  const metin = () => r.root.findAll(n => n.props.testID === 'lfa-dusen-vurus-metin' && typeof n.props.children === 'string')[0]?.props.children ?? null;
  return { r, birak, metin };
};

test('EN: çoğul ve tekil; soluk, dokunuşu delmez; 2,4 sn sonra solar', () => {
  const a = senaryo(3);
  expect(a.metin()).toBe("3 taps didn't count — the line was down too long.");
  const kap = a.r.root.findAll(n => n.props.testID === 'lfa-dusen-vurus' && n.props.pointerEvents === 'none');
  expect(kap.length).toBeGreaterThan(0);
  expect(DUSEN_TUTUS_MS).toBe(2400);
  act(() => a.r.unmount());
  a.birak();
  const b = senaryo(1);
  expect(b.metin()).toBe("1 tap didn't count — the line was down too long.");
  act(() => b.r.unmount());
  b.birak();
});

test('TR: iOS baytı', () => {
  mockDil = 'tr';
  const a = senaryo(4);
  expect(a.metin()).toBe('4 vuruş sayılmadı — bağlantı çok uzun koptu.');
  act(() => a.r.unmount());
  a.birak();
});

test('kayıp yoksa satır yok', () => {
  const s = soket();
  const birak = lfaSoketKopru(s.ws, tepki);
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<LfaOyunEkrani />); });
  useLFAStore.getState().sendNormal();
  act(() => { jest.advanceTimersByTime(1000); });
  act(() => { s.ac(); });
  expect(r.root.findAll(n => n.props.testID === 'lfa-dusen-vurus')).toHaveLength(0);
  act(() => r.unmount());
  birak();
});
