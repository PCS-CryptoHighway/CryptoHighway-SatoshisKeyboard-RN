/**
 * A-23 · Rehber gerçek kabukta: A-13 kaydı → `yol.ts` bindirmesi → gerçek
 * `SkNavigator` döngüsü. Train › Lessons rayındaki TUTORIALS çipi Rehber
 * merkezine, çekmecenin ONBOARDING satırı Onboarding'e gider (boş kök değil).
 * Ağır CH kökleri `kabuk.test` / `kayit.test` gibi yer tutucu; rehber ekranları GERÇEK.
 */
import React from 'react';
import { View } from 'react-native';

jest.setTimeout(180_000);
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
const bos = (id: string) => () => <View testID={id} />;
jest.mock('../../src/screens/LFAScreen', () => bos('ch-lfa'));
jest.mock('../../src/screens/ProScreen', () => bos('ch-pro'));
jest.mock('../../src/screens/TerminalScreen', () => bos('ch-terminal'));
// A-9 (RN-2 birleşimi): Fun/Ranked kökü gerçek terminal (WS ister) — `kabuk.test` gibi yer tutucu.
// Blok 519: Train · Lessons kökü kendi süitinde (`src/sk/ekranlar/train/__tests__`) ölçülür.
jest.mock('../../src/sk/ekranlar/train/TrainKoku', () => ({ TrainKoku: bos('sk-train-koku') }));
jest.mock('../../src/sk/terminal/SkTerminalKoku', () => ({ SkTerminalKoku: ({ mod }: { mod: string }) => bos(`sk-terminal-${mod}`)() }));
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
jest.mock('../../src/sk/kabuk/ustBarOzeti', () => ({
  useUstBarOzeti: () => ({ avatarUrl: '', para: '-', gold: '-', h2o: '-', seri: 0, okunmamis: 0, bagli: false, cevrimici: 0 }),
  useUstBarTazele: () => jest.fn(),
}));
jest.mock('../../src/sk/ekranlar/rehber/huni', () => ({ huni: jest.fn() }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
  expect({ id, bulundu: !!n }).toEqual({ id, bulundu: true });
  await act(async () => { n.props.onClick ? n.props.onClick() : n.props.onPress?.(); });
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
};

afterEach(() => { act(() => son?.unmount()); son = undefined; });
beforeEach(async () => {
  await AsyncStorage.clear();
  useSkDurum.setState({
    mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', proPiyasa: 'BTC', rayCipi: {}, dunya: 'terminal',
    tekrarBasis: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 }, tepeye: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 },
    cekmeceAcik: false, sonDunyaDegisimi: undefined, sonTekrarBasis: {},
  });
  useFlagsStore.setState({ kabuk: 'sk' });
});

test('Train › Lessons › TUTORIALS → Rehber merkezi (boş kök değil); geri → dünya', async () => {
  const r = await kur();
  await bas(r, 'sk-sekme-train');
  await bas(r, 'sk-cip-TUTORIALS');
  expect(var_(r, 'rehber-hub')).toBe(true);
  expect(var_(r, 'sk-bos-kok-tutorials')).toBe(false);
  await bas(r, 'rehber-hub-forge');
  expect(var_(r, 'rehber-forge')).toBe(true);
  await bas(r, 'rehber-kapat');
  await bas(r, 'rehber-hub-geri');
  expect(var_(r, 'rehber-hub')).toBe(false);
  expect(var_(r, 'sk-ray-train')).toBe(true);
});

test('çekmece ONBOARDING → Onboarding (boş kök değil); Atla → geri', async () => {
  const r = await kur();
  await bas(r, 'sk-cekmece-ac');
  await bas(r, 'sk-cekmece-ONBOARDING');
  expect(var_(r, 'onboarding')).toBe(true);
  expect(var_(r, 'sk-bos-kok-onboarding')).toBe(false);
  await bas(r, 'onboarding-atla');
  expect(var_(r, 'onboarding')).toBe(false);
});
