/**
 * A-15 · uçtan uca: GERÇEK `SkNavigator` (A-13 döngüsü) → çekmece satırı →
 * bu dilimin ekranı (boş kök değil) → geri. Ağır CH kökleri `kabuk.test` /
 * `kayit.test` gibi yer tutucu; servisler sahte (ağ yok).
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
const bos = (id: string) => () => <View testID={id} />;
jest.mock('../../../../navigations/ProfileNavigator', () => bos('ch-profile'));
jest.mock('../../../../components/GlobalHeader', () => () => null);
jest.mock('../../../../components/UnityGameLayer', () => () => null);
jest.mock('../../../../components/Avatar', () => () => null);
jest.mock('../../../../screens/LFAScreen', () => bos('ch-lfa'));
jest.mock('../../../../screens/ProScreen', () => bos('ch-pro'));
jest.mock('../../../../screens/TerminalScreen', () => bos('ch-terminal'));
// A-9 (RN-2 birleşimi): Fun/Ranked kökü gerçek terminal (WS ister) — `kabuk.test` gibi yer tutucu.
jest.mock('../../../../sk/terminal/SkTerminalKoku', () => ({ SkTerminalKoku: ({ mod }: { mod: string }) => bos(`sk-terminal-${mod}`)() }));
jest.mock('../../../../screens/ActivityScreen', () => bos('ch-activity'));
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
jest.mock('../../../../screens/LFAMiniScreen', () => () => null);
jest.mock('../../../../screens/LFALaserScreen', () => () => null);
jest.mock('../../../../screens/LfaEquipmentScreen', () => () => null);
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));
jest.mock('../../../kabuk/ustBarOzeti', () => ({
  useUstBarOzeti: () => ({ avatarUrl: '', para: '-', gold: '-', h2o: '-', seri: 0, okunmamis: 0, bagli: false, cevrimici: 0 }),
  useUstBarTazele: () => jest.fn(),
}));
jest.mock('../servis', () => ({
  ...jest.requireActual('../servis'),
  tercihleriOku: jest.fn(async () => ({ userId: 'u', pushEnabled: false, locale: 'en-US', timezone: 'Europe/Istanbul', allowedTopics: [] })),
  tercihleriYaz: jest.fn(async () => undefined),
  rizaOku: jest.fn(async () => ({ granted: false, grantedAt: null, revokedAt: null, textVersion: null, currentTextVersion: 'v1', needsRenewal: false })),
  istatistikOku: jest.fn(),
}));
jest.mock('../bildirimIzni', () => ({
  izinDurumu: jest.fn(async () => 'izinli'),
  izinIste: jest.fn(async () => 'izinli'),
  sistemAyarlariniAc: jest.fn(),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkNavigator from '../../../../navigations/SkNavigator';
import { useSkDurum } from '../../../kabuk/durum';
import { useFlagsStore } from '../../../../store/flagsStore';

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
/** `son`: aynı adlı çekmece satırlarının sonuncusu (bkz. NOTIFICATIONS). */
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string, son_ = false) => {
  const l = bul(r, id);
  const n = son_ ? l[l.length - 1] : l[0];
  expect(n).toBeDefined();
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
  useSkDurum.setState({
    mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', proPiyasa: 'BTC', rayCipi: {}, dunya: 'terminal',
    tekrarBasis: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 }, tepeye: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 },
    cekmeceAcik: false, sonDunyaDegisimi: undefined, sonTekrarBasis: {},
  });
  useFlagsStore.setState({ kabuk: 'sk' });
});

test.each([
  ['NOTIFICATIONS', 'ayar-bildirim', 'notificationsSettings'],
  ['GRAPHICS', 'ayar-grafik', 'graphicsSettings'],
  ['PASSWORD', 'ayar-sifre', 'updatePassword'],
  ['STATS', 'ayar-istatistik', 'userStats'],
])('çekmece %s → A-15 ekranı (boş kök değil) → geri', async (satir, ekran, yol) => {
  const r = await kur();
  await bas(r, 'sk-cekmece-ac');
  // Çekmecede İKİ "NOTIFICATIONS" var (iOS'la aynı): SK fazlası = bildirim kutusu
  // (`notifications` → Profile), Ayarlar bölümü = bildirim AYARLARI. Bölümler
  // fazlalıktan SONRA çizilir → ayar satırı sonuncusu.
  if (satir === 'NOTIFICATIONS') expect(bul(r, 'sk-cekmece-NOTIFICATIONS')).toHaveLength(2);
  await bas(r, `sk-cekmece-${satir}`, true);
  expect(var_(r, ekran)).toBe(true);
  expect(var_(r, `sk-bos-kok-${yol}`)).toBe(false);
  await bas(r, `${ekran}-geri`);
  expect(var_(r, ekran)).toBe(false);
});
