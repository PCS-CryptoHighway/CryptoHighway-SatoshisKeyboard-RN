/**
 * A-16 · kayıt UÇTAN UCA: gerçek `SkNavigator` + gerçek A-13 kancası + gerçek
 * mağaza `rotalar.ts`i. Çekmece STORE satırları boş kök yerine mağazanın
 * ekranlarını açar (doğru sekmeyle). Sahte olan yalnız sınırlar: A-4 para
 * kancaları, mağaza okuma servisi, envanter, ağır CH kökleri (A-13 testiyle aynı).
 */
import React from 'react';
import { View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
const bos = (id: string) => () => <View testID={id} />;
jest.mock('../../src/screens/LFAScreen', () => bos('ch-lfa'));
jest.mock('../../src/screens/ProScreen', () => bos('ch-pro'));
jest.mock('../../src/screens/TerminalScreen', () => bos('ch-terminal'));
// A-9 (RN-2 birleşimi): Fun/Ranked kökü gerçek terminal (WS ister) — `kabuk.test` gibi yer tutucu.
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
jest.mock('../../src/hook/iap/useIAPController', () => ({
  useIAPController: () => ({ isReady: false, storeProducts: {}, requestPurchase: jest.fn(), isProcessing: false, processingSku: null }),
}));
jest.mock('../../src/hook/subscription/useSubscriptionController', () => ({
  useSubscriptionController: () => ({
    plans: [], activeSubscription: null, loading: false, isProcessing: false, isRestoring: false, isReady: false,
    purchase: jest.fn(), restore: jest.fn(),
  }),
}));
jest.mock('../../src/sk/ekranlar/magaza/servis', () => ({
  topuplar: async () => ({ durum: 'offline' }),
  paketKatalogu: async () => ({ durum: 'offline' }),
  kurucuTeklifi: async () => ({ durum: 'offline' }),
  vipDurumu: async () => ({ durum: 'offline' }),
  siraDurumu: async () => ({ durum: 'offline' }),
  h2oKapisi: async () => ({ semsiye: null, modul: null }),
}));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({ useUserItems: () => ({ data: undefined }) }));
jest.mock('../../src/services/subscription/subscription.service', () => ({ getUserActiveSubscription: async () => null }));
jest.mock('../../src/store/authStore', () => ({
  useAuthStore: Object.assign((sel: (s: unknown) => unknown) => sel({ user: { uid: 'u1' }, isAuthenticated: true }), {
    getState: () => ({ user: { uid: 'u1' }, isAuthenticated: true }),
  }),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkNavigator from '../../src/navigations/SkNavigator';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import { useFlagsStore } from '../../src/store/flagsStore';

let son: ReactTestRenderer.ReactTestRenderer | undefined;
// gcTime Infinity + clear: varsayılan 5 dk'lık gc sayacı jest'i asılı bırakır (A-24 ölçümü).
const qc = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity, retry: false } } });
const kur = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <NavigationContainer>
          <SkNavigator />
        </NavigationContainer>
      </QueryClientProvider>,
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
  await act(async () => { await new Promise(res => setTimeout(res, 250)); });
};

jest.setTimeout(60_000);
afterEach(async () => {
  await act(async () => son?.unmount());
  son = undefined;
  qc.clear();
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
  ['GOLD', 'magaza-gold', 'purchaseGold'],
  ['SUBSCRIPTIONS', 'magaza-abonelik', 'purchaseSubscriptions'],
])('çekmece STORE › %s → mağaza ekranı doğru sekmede (boş kök değil)', async (satir, sekme, yol) => {
  const r = await kur();
  await bas(r, 'sk-cekmece-ac');
  await bas(r, `sk-cekmece-${satir}`);
  expect(var_(r, 'magaza-ekrani')).toBe(true);
  expect(var_(r, sekme)).toBe(true);
  expect(var_(r, `sk-bos-kok-${yol}`)).toBe(false);
});

test('çekmece STORE › MEMBERSHIP → üyelik durumu ekranı', async () => {
  const r = await kur();
  await bas(r, 'sk-cekmece-ac');
  await bas(r, 'sk-cekmece-MEMBERSHIP');
  expect(var_(r, 'abonelik-durumu')).toBe(true);
  expect(var_(r, 'sk-bos-kok-subscriptionStatus')).toBe(false);
});

test('yükleme sırası: ekran modülü KAYITTAN ÖNCE yüklense de kayıt bileşeni çözer (döngü undefined yakalamaz)', () => {
  jest.isolateModules(() => {
    require('../../src/sk/ekranlar/magaza/MagazaEkrani');
    require('../../src/sk/ekranlar/magaza/AbonelikDurumuEkrani');
    const { skGruplari: gruplar } = require('../../src/sk/ekranlar/kayit');
    const ekranlar = gruplar().magaza.ekranlar as Array<{ ad: string; component: unknown }>;
    expect(ekranlar.map(e => [e.ad, typeof e.component])).toEqual([
      ['SkMagazaVitrin', 'function'],
      ['SkMagazaUyelik', 'function'],
    ]);
  });
});
