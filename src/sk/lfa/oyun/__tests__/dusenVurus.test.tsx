/**
 * X114-D4-5 → D4-6 (Blok 568) · düşen vuruş beyanı oyun ekranında merkez pop'la
 * (iOS `lfaOutboxDrops` → `realizePop` .subtle .loss rdlSolukAcik, 20.40).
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
import { VARSAYILAN_SURE_SN } from '../kaplama/patlama';
import { rdl } from '../../../tema';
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
  const metin = () => r.root.findAll(n => n.props.testID === 'lfa-patlama-metin' && typeof n.props.children === 'string')[0]?.props.children ?? null;
  const stil = () => Object.assign({}, ...[r.root.findAll(n => n.props.testID === 'lfa-patlama-metin')[0].props.style].flat(4));
  return { r, birak, metin, stil };
};

test('EN: çoğul ve tekil; subtle (28 pt), soluk, dokunuşu delmez; 1,4 sn sonra söner', () => {
  const a = senaryo(3);
  expect(a.metin()).toBe("3 taps didn't count — the line was down too long.");
  expect(a.stil()).toMatchObject({ fontSize: 28, color: rdl().soluk });
  const kap = a.r.root.findAll(n => n.props.testID === 'lfa-patlama' && n.props.pointerEvents === 'none');
  expect(kap.length).toBeGreaterThan(0);
  act(() => { jest.advanceTimersByTime(VARSAYILAN_SURE_SN * 1000); });
  expect(a.metin()).toBeNull();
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

test('kayıp yoksa pop yok', () => {
  const s = soket();
  const birak = lfaSoketKopru(s.ws, tepki);
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<LfaOyunEkrani />); });
  useLFAStore.getState().sendNormal();
  act(() => { jest.advanceTimersByTime(1000); });
  act(() => { s.ac(); });
  // Vuruşun kendi «+1» pop'u 1,4 sn'de söner; düşen vuruş beyanı doğmaz.
  act(() => { jest.advanceTimersByTime(1400); });
  expect(r.root.findAll(n => n.props.testID === 'lfa-patlama')).toHaveLength(0);
  act(() => r.unmount());
  birak();
});
