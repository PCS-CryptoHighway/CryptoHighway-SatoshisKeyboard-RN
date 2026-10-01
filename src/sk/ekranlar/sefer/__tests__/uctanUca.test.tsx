/**
 * A-22 · uçtan uca: gerçek `SkNavigator` (A-13 döngüsü) → Pro dünyası → ray
 * çipi SEFER / HUNT → bu dilimin ekranı (boş kök DEĞİL) → geri. Ağır CH
 * kökleri `kabuk.test` / `kayit.test` gibi yer tutucu; veri `apiClient`
 * sahtesinden Server biçiminde.
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
// RN-2: `kayit.ts` 12 grubu yükler → mağaza › `caravan.service` açılışta `new ApiClient`; sahte yalnız sınıfı yüklenebilir kılar (davranış yok).
jest.mock('../../../../services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
const bos = (id: string) => () => <View testID={id} />;
jest.mock('../../../../screens/LFAScreen', () => bos('ch-lfa'));
jest.mock('../../../../screens/ProScreen', () => bos('ch-pro'));
jest.mock('../../../../screens/TerminalScreen', () => bos('ch-terminal'));
// A-9 (RN-2 birleşimi): Fun/Ranked kökü gerçek terminal (WS ister) — `kabuk.test` gibi yer tutucu.
jest.mock('../../../../sk/terminal/SkTerminalKoku', () => ({ SkTerminalKoku: ({ mod }: { mod: string }) => bos(`sk-terminal-${mod}`)() }));
jest.mock('../../../../screens/ActivityScreen', () => bos('ch-activity'));
jest.mock('../../../../navigations/ProfileNavigator', () => bos('ch-profile'));
jest.mock('../../../../screens/LockScreen', () => () => null);
jest.mock('../../../../screens/MineRiftScreen', () => () => null);
jest.mock('../../../../screens/LimitOrderScreen', () => () => null);
jest.mock('../../../../screens/LastTransactionScreen', () => () => null);
jest.mock('../../../../screens/SwapDetailScreen', () => () => null);
jest.mock('../../../../screens/PnlAnalysis', () => () => null);
jest.mock('../../../../screens/LeaderboardScreen', () => () => null);
jest.mock('../../../../screens/MergeFallScreen', () => () => null);
jest.mock('../../../../screens/TerminalProScreen/TradePairDetailScreen', () => () => null);
jest.mock('../../../../screens/CreateOrderScreen', () => () => null);
jest.mock('../../../../screens/LFAMiniScreen', () => bos('ch-lfa-mini'));
jest.mock('../../../../screens/LFALaserScreen', () => () => null);
jest.mock('../../../../screens/LfaEquipmentScreen', () => () => null);
jest.mock('../../../../components/GlobalHeader', () => () => null);
jest.mock('../../../../components/UnityGameLayer', () => () => null);
jest.mock('../../../../components/Avatar', () => () => null);
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));
jest.mock('../../../kabuk/ustBarOzeti', () => ({
  useUstBarOzeti: () => ({ avatarUrl: '', para: '-', gold: '-', h2o: '-', seri: 0, okunmamis: 0, bagli: false, cevrimici: 0 }),
  useUstBarTazele: () => jest.fn(),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkNavigator from '../../../../navigations/SkNavigator';
import { apiClient } from '../../../../services/apiClient';
import { useAuthStore } from '../../../../store/authStore';
import { useFlagsStore } from '../../../../store/flagsStore';
import { useSkDurum } from '../../../kabuk/durum';
import { useHuntDurumu, useSeferDurumu } from '../durum';
import { huntDurumuHam, seferDurumuHam } from '../__ornek__/ornek';

const api = apiClient as unknown as Record<'get' | 'post' | 'delete', jest.Mock>;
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
  expect([id, n !== undefined]).toEqual([id, true]);
  await act(async () => {
    n.props.onClick ? n.props.onClick() : n.props.onPress?.();
  });
  await act(async () => {
    await new Promise(res => setTimeout(res, 250));
  });
};

afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});
beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  api.get.mockImplementation(async (yol: string) =>
    yol === '/sefer/durum' ? { data: seferDurumuHam() } : yol === '/hunt/durum' ? { data: huntDurumuHam() } : { error: { status: 404 } },
  );
  useAuthStore.setState({ user: { uid: 'u1' } as never });
  useSeferDurumu.setState({ durum: null, hataMesaji: null, sonOkuma: null, okunanUid: null });
  useHuntDurumu.setState({ durum: null, hataMesaji: null, sonOkuma: null, okunanUid: null });
  useSkDurum.setState({
    mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', proPiyasa: 'BTC', rayCipi: {}, dunya: 'terminal',
    tekrarBasis: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 }, tepeye: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 },
    cekmeceAcik: false, sonDunyaDegisimi: undefined, sonTekrarBasis: {},
  });
  useFlagsStore.setState({ kabuk: 'sk' });
});

test('Pro › SEFER: çip boş kök yerine SEFER ekranını iter; veri /sefer/durum\'dan; geri kabuğa döner', async () => {
  const r = await kur();
  await bas(r, 'sk-sekme-pro');
  await bas(r, 'sk-cip-SEFER');
  expect(var_(r, 'sefer-ekrani')).toBe(true);
  expect(var_(r, 'sk-bos-kok-sefer')).toBe(false);
  expect(api.get).toHaveBeenCalledWith('/sefer/durum');
  expect(var_(r, 'sefer-kart-sf-1')).toBe(true);
  await bas(r, 'sefer-ekrani-geri');
  expect(var_(r, 'sefer-ekrani')).toBe(false);
  expect(var_(r, 'sk-ray-pro')).toBe(true);
});

test('Pro › HUNT: çip HUNT ekranını iter; veri /hunt/durum\'dan', async () => {
  const r = await kur();
  await bas(r, 'sk-sekme-pro');
  await bas(r, 'sk-cip-HUNT');
  expect(var_(r, 'hunt-ekrani')).toBe(true);
  expect(var_(r, 'sk-bos-kok-hunt')).toBe(false);
  expect(api.get).toHaveBeenCalledWith('/hunt/durum');
  expect(var_(r, 'hunt-slot-1-dolu')).toBe(true);
});
