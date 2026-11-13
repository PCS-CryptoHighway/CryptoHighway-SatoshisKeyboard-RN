/**
 * A-13 · sk-kayit · kayıt kancası uçtan uca: bir grubun `rotalar.ts`i yolu
 * açar ve ekranı verir → `yol.ts` tabanın üstüne bindirir → gerçek
 * `SkNavigator` ekranı DÖNGÜYLE kaydeder → çekmece satırı boş kök yerine o
 * ekrana gider. Öteki yollar yerinde (boş kök kalır). Ağır CH kökleri
 * `kabuk.test` gibi yer tutucu; sahte olan yalnız deneme grubunun ekranı.
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
const bos = (id: string) => () => <View testID={id} />;
jest.mock('../../src/screens/LFAScreen', () => bos('ch-lfa'));
jest.mock('../../src/screens/ProScreen', () => bos('ch-pro'));
jest.mock('../../src/screens/TerminalScreen', () => bos('ch-terminal'));
// A-9 (sk-birlesim3): Fun/Ranked kökü gerçek terminal (WS ister) — `kabuk.test` gibi yer tutucu.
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
// Deneme grubu: A-14'ün yazacağı şekil — `worldChat` tabanda boş kök, burada gerçek ekran.
jest.mock('../../src/sk/ekranlar/sosyal/rotalar', () => {
  const { View: V } = require('react-native');
  const DenemeSohbet = () => <V testID="deneme-sohbet" />;
  return {
    rotalar: {
      yollar: { worldChat: { rota: 'SkSosyalDeneme' } },
      ekranlar: [{ ad: 'SkSosyalDeneme', component: DenemeSohbet, options: { animation: 'slide_from_right' } }],
    },
  };
});

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkNavigator from '../../src/navigations/SkNavigator';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import { useFlagsStore } from '../../src/store/flagsStore';
import { YOL_TABANI, bosKok, rnHedefi, yolTablosu } from '../../src/sk/kabuk/yol';
import { kayitDenetimi, skGruplari } from '../../src/sk/ekranlar/kayit';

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

test('grup kaydı tabloya biner: worldChat boş kökten gerçek ekrana; taban değişmez; denetim temiz', () => {
  expect(YOL_TABANI.worldChat).toHaveProperty('bos');
  expect(rnHedefi('worldChat')).toEqual({ rota: 'SkSosyalDeneme' });
  expect(bosKok('worldChat')).toBeUndefined();
  expect(bosKok('dmInbox')).toBeDefined();
  expect(Object.keys(yolTablosu())).toHaveLength(91); // iOS 7a022985 I4-K2: +6 kabuk 2 yolu · birlesim-6: +dailyQuests +4 Train · sk-rn-sk-streak: +skStreak · X151: +openSourceLicenses
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
});

test('SkNavigator grup ekranını döngüyle kaydeder: çekmece WORLD CHAT → grup ekranı (boş kök değil)', async () => {
  const r = await kur();
  await bas(r, 'sk-cekmece-ac');
  await bas(r, 'sk-cekmece-WORLD CHAT');
  expect(var_(r, 'deneme-sohbet')).toBe(true);
  expect(var_(r, 'sk-bos-kok-worldChat')).toBe(false);
});

test('kaydı olmayan yol yerinde: çekmece LFK → dürüst boş kök', async () => {
  const r = await kur();
  await bas(r, 'sk-cekmece-ac');
  await bas(r, 'sk-cekmece-LFK');
  expect(var_(r, 'sk-bos-kok-lfk')).toBe(true);
  expect(var_(r, 'deneme-sohbet')).toBe(false);
});
