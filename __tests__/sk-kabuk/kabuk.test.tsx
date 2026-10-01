/**
 * A-10 · kabuk ağacı: gerçek `SkNavigator` + gerçek bottom-tabs/native-stack;
 * yalnız ağır CH kökleri ve veri hook'ları yer tutucu. Ölçülen: beş dünya,
 * üst çubuk, ray (pil + ⓘ + D7 süzgeci), bekleyen dünya, sekme geçişi, Pro
 * coin döngüsü, çekmece yalnız ☰'den (iOS nöbet Y5), kabuk anahtarı.
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en' }));
const bos = (id: string) => () => <View testID={id} />;
jest.mock('../../src/screens/LFAScreen', () => bos('ch-lfa'));
jest.mock('../../src/screens/ProScreen', () => bos('ch-pro'));
// A-9: Fun/Ranked kökü artık gerçek terminal (kendi testleri `src/sk/terminal/__tests__`); burada yer tutucu.
jest.mock('../../src/sk/terminal/SkTerminalKoku', () => ({ SkTerminalKoku: ({ mod }: { mod: string }) => bos(`sk-terminal-${mod}`)() }));
jest.mock('../../src/screens/TerminalScreen', () => bos('ch-terminal'));
jest.mock('../../src/screens/ActivityScreen', () => bos('ch-activity'));
jest.mock('../../src/navigations/ProfileNavigator', () => bos('ch-profile'));
jest.mock('../../src/screens/LockScreen', () => () => null);
jest.mock('../../src/screens/MineRiftScreen', () => () => null);
jest.mock('../../src/screens/LimitOrderScreen', () => () => null);
jest.mock('../../src/screens/LastTransactionScreen', () => () => null);
jest.mock('../../src/screens/SwapDetailScreen', () => () => null);
jest.mock('../../src/screens/PnlAnalysis', () => () => null);
jest.mock('../../src/screens/LeaderboardScreen', () => () => null);
jest.mock('../../src/screens/MergeFallScreen', () => () => null);
jest.mock('../../src/screens/TerminalProScreen/TradePairDetailScreen', () => () => null);
jest.mock('../../src/screens/CreateOrderScreen', () => () => null);
jest.mock('../../src/screens/LFAMiniScreen', () => () => null);
jest.mock('../../src/screens/LFALaserScreen', () => () => null);
jest.mock('../../src/screens/LfaEquipmentScreen', () => () => null);
jest.mock('../../src/components/GlobalHeader', () => () => null);
jest.mock('../../src/components/UnityGameLayer', () => () => null);
jest.mock('../../src/components/Avatar', () => () => null);
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));
const mockTazele = jest.fn();
jest.mock('../../src/sk/kabuk/ustBarOzeti', () => ({
  useUstBarOzeti: () => ({ avatarUrl: '', para: '-', gold: '-', h2o: '-', seri: 0, okunmamis: 3, bagli: false, cevrimici: 0 }),
  useUstBarTazele: () => mockTazele,
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import SkNavigator from '../../src/navigations/SkNavigator';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import { useFlagsStore } from '../../src/store/flagsStore';

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const kur = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer>
        <SkNavigator />
      </NavigationContainer>,
    );
  });
  son = r;
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  expect(n).toBeDefined();
  await act(async () => { n.props.onClick ? n.props.onClick() : n.props.onPress?.(); });
};

afterEach(() => { act(() => son?.unmount()); son = undefined; });
beforeEach(() => {
  useSkDurum.setState({
    mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', dunya: 'terminal',
    tekrarBasis: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 }, tepeye: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 },
    cekmeceAcik: false, sonDunyaDegisimi: undefined, sonTekrarBasis: {},
  });
  useFlagsStore.setState({ kabuk: 'sk' });
  mockTazele.mockClear();
});

test('kök: beş sekme, üst çubuk, ray, Fun terminali (A-9 kökü; sahte ekran yok)', async () => {
  const r = await kur();
  expect(var_(r, 'sk-kok')).toBe(true);
  expect(var_(r, 'sk-alt-navigator')).toBe(true);
  for (const d of ['terminal', 'train', 'keyboard', 'signal', 'pro']) expect(var_(r, `sk-sekme-${d}`)).toBe(true);
  expect(var_(r, 'sk-ust-bar')).toBe(true);
  expect(var_(r, 'sk-ray-terminal')).toBe(true);
  expect(var_(r, 'sk-pil-terminal-fun')).toBe(true);
  expect(var_(r, 'sk-pil-terminal-ranked')).toBe(true);
  expect(var_(r, 'sk-bilgi-craft.mode')).toBe(true);
  expect(var_(r, 'sk-terminal-fun')).toBe(true);
  expect(var_(r, 'sk-bekleyen-terminal-fun')).toBe(false);
  expect(var_(r, 'ch-terminal')).toBe(false);
});

test('D7: kök çipi çizilir, henüz yazılmamış çip (ARCADE) ve RN\'de olmayan yol ÇİZİLMEZ', async () => {
  const r = await kur();
  expect(var_(r, 'sk-cip-TERMINAL')).toBe(true);
  expect(var_(r, 'sk-cip-ARCADE')).toBe(false);
  await bas(r, 'sk-sekme-pro');
  expect(useSkDurum.getState().dunya).toBe('pro');
  expect(var_(r, 'ch-pro')).toBe(true);
  expect(var_(r, 'sk-cip-ACTIVITY')).toBe(true);     // RN'de var
  expect(var_(r, 'sk-cip-ACHIEVEMENTS')).toBe(false); // RN 1.3'te yok
  expect(var_(r, 'sk-cip-BTC FALL')).toBe(false);     // henüz yok (M4)
});

test('pil: Ranked seçilince ray değişir, sohbet susar (M0 chat kuralı)', async () => {
  const r = await kur();
  expect(var_(r, 'sk-sohbet')).toBe(true);
  await bas(r, 'sk-pil-terminal-ranked');
  expect(useSkDurum.getState().mod).toBe('ranked');
  expect(var_(r, 'sk-terminal-ranked')).toBe(true);
  expect(var_(r, 'sk-sohbet')).toBe(false);
});

test('kendi tuşu: Pro\'da tekrar basış coin döndürür; öteki dünyada tepedeyken yenile + fren', async () => {
  const r = await kur();
  const simdi = jest.spyOn(Date, 'now').mockReturnValue(1_000);
  await bas(r, 'sk-sekme-pro');
  simdi.mockReturnValue(10_000); // çift dokunuş penceresi dışına
  await bas(r, 'sk-sekme-pro');
  expect(useSkDurum.getState().proCoin).toBe('ETH');
  await bas(r, 'sk-sekme-signal');
  simdi.mockReturnValue(20_000);
  await bas(r, 'sk-sekme-signal');
  expect(mockTazele).toHaveBeenCalledTimes(1);
  simdi.mockReturnValue(20_100);
  await bas(r, 'sk-sekme-signal'); // fren: 0,5 sn içinde
  expect(mockTazele).toHaveBeenCalledTimes(1);
  simdi.mockRestore();
});

test('Y5: çekmece yalnız ☰ ile açılır; kapsül tuşları açmaz; tepesinde kabuk anahtarı', async () => {
  const r = await kur();
  expect(var_(r, 'sk-cekmece')).toBe(false);
  for (const d of ['train', 'keyboard', 'signal', 'pro', 'terminal', 'terminal']) await bas(r, `sk-sekme-${d}`);
  expect(var_(r, 'sk-cekmece')).toBe(false);
  await bas(r, 'sk-cekmece-ac');
  expect(var_(r, 'sk-cekmece')).toBe(true);
  expect(var_(r, 'sk-kabuk-anahtari')).toBe(true);
  expect(var_(r, 'sk-cekmece-PROFILE')).toBe(true);      // RN'de var
  expect(var_(r, 'sk-cekmece-LFK')).toBe(false);          // henüz yok → çizilmez
  expect(var_(r, 'sk-cekmece-WORLD CHAT')).toBe(false);   // RN 1.3'te yok
});
