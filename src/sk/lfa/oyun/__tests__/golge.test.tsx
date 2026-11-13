/**
 * Blok 569 · kaplama gölgeleri — iOS SwiftUI `.shadow(color:radius:y:)` → RN `boxShadow` (`iosGolgesi`, bulanıklık = 2 × yarıçap).
 * Omegatsu sonuç kartı (`LFAOmegatsuResultHost`: kademe aksanı 0,18 r40 y8 + `rdlGolge(0.5)` r20 y4) · eşya düşüşü kartı
 * (`ItemDropPopup`: aksan 0,20 r12 y4) · toast (`rdlGolge(0.3)` r8 y2). Gölge rengi X127 rolünden (`golge`).
 */
import React from 'react';
import { AccessibilityInfo } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { SABIT } from '../../../ekranlar/rehber/renk';
import { rdl } from '../../../tema';
import { renkDizesi } from '../../../tema';
import { KART_GOLGELERI, iosGolgesi } from '../kaplama/sonuc';
import { OLCU } from '../kaplama/drop';
import { OmegatsuSonucu } from '../kaplama/OmegatsuSonucu';
import { EsyaDususu } from '../kaplama/EsyaDususu';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), dispatch: jest.fn() }),
}));

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string) => spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout;

kosulluBlok(iosVar, 'IOS')('iOS gölgeleri', () => {
  it('sonuç kartı iki gölge; düşüş kartı ve toast', () => {
    expect(iosOku('Components/LFAGame/LFAOmegatsuResultHost.swift')).toMatch(/\.shadow\(color: tierAccent\.opacity\(0\.18\), radius: 40, y: 8\)\s*\.shadow\(color: Color\.rdlGolge\(0\.5\), radius: 20, y: 4\)/);
    const p = iosOku('Components/Animations/ItemDropPopup.swift');
    expect(p).toMatch(/\.shadow\(color: accent\.opacity\(0\.20\), radius: 12, y: 4\)/);
    expect(p).toMatch(/\.shadow\(color: Color\.rdlGolge\(0\.3\), radius: 8, y: 2\)/);
    expect(KART_GOLGELERI).toEqual({ kademe: { alfa: 0.18, yaricap: 40, y: 8 }, golge: { alfa: 0.5, yaricap: 20, y: 4 } });
    expect(OLCU.kart).toMatchObject({ golge: 0.2, golgeYaricap: 12, golgeY: 4 });
    expect(OLCU.toast).toMatchObject({ golge: 0.3, golgeYaricap: 8, golgeY: 2 });
  });
});

const stil = (n: ReactTestRenderer.ReactTestInstance) => Object.assign({}, ...[n.props.style].flat(6).filter(Boolean));
const kartBul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => typeof n.type !== 'string' && n.props.style && stil(n).boxShadow)[0] ?? r.root.findAll(n => n.props.testID === id)[0];

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(() => Promise.resolve(false));
});
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

it('iosGolgesi: bulanıklık 2 × yarıçap, yalnız dikey kayma', () => {
  expect(iosGolgesi('red', 20, 4)).toEqual({ offsetX: 0, offsetY: 4, blurRadius: 40, color: 'red' });
});

it('sonuç kartı: kademe aksanı 0,18 + gölge rolü 0,5 (koyu tema = siyah)', () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<OmegatsuSonucu />); });
  act(() => {
    useLFAStore.setState({ omegatsuResult: { score: '1', displayScore: '1', peakAPS: '1', dropTier: 'Ancient', drop: null, dailyP1xReward: '0', isFirstChainOfDay: false, ranked: true } });
  });
  const kart = kartBul(r, 'lfa-sonuc-kart');
  expect(stil(kart).boxShadow).toEqual([
    { offsetX: 0, offsetY: 8, blurRadius: 80, color: renkDizesi(SABIT.tierAncient, 0.18) },
    { offsetX: 0, offsetY: 4, blurRadius: 40, color: rdl().golge(0.5) },
  ]);
  expect(rdl().golge(0.5)).toBe('rgba(0,0,0,0.5)');
  act(() => r.unmount());
});

it('düşüş kartı aksan 0,20 r12 y4; toast gölge rolü 0,3 r8 y2', () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(<EsyaDususu tur="ancient" ad="Keyboard" kademe="ANCIENT" sahip={null} kapandi={() => {}} />); });
  expect(stil(kartBul(r, 'lfa-drop-kart')).boxShadow).toEqual([{ offsetX: 0, offsetY: 4, blurRadius: 24, color: renkDizesi(SABIT.tierAncient, 0.2) }]);
  act(() => r.unmount());
  act(() => { r = ReactTestRenderer.create(<EsyaDususu tur="basic" ad="Keyboard" kademe="STANDARD" sahip={null} kapandi={() => {}} />); });
  expect(stil(kartBul(r, 'lfa-drop-toast')).boxShadow).toEqual([{ offsetX: 0, offsetY: 2, blurRadius: 16, color: rdl().golge(0.3) }]);
  act(() => r.unmount());
});
