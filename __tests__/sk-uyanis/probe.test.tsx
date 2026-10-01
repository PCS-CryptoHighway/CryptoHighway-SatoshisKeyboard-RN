/**
 * Orkestra 10-01 (iOS paritesi) — uyanışın Android girişi: çekmece ONBOARDING
 * A-23 turuna (`SkRehberOnboarding`) gider; uyanış (`SkUyanis`) her dünya
 * yığınında kayıtlı kalır ve iOS'taki gibi YALNIZ dev probe'u açar (dev menüsü
 * "uyanış probe" → `sk_dev_beat` → kabuk kurulunca bir kez itilir).
 * Gerçek `SkNavigator`; ağır kökler `kayit.test` gibi yer tutucu, uyanış
 * ekranının kendisi yer tutucu (kendi testleri `ekran.test`).
 * Probe yoksa uyanış açılmaz: aynı `SkNavigator`ı çizen öteki testler
 * (`kabuk.test`, `kayit.test`, dilimlerin çekmece testleri) bunu her koşuda sınar.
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
jest.mock('../../src/sk/uyanis/ekran/SkUyanisEkrani', () => {
  const { View: V } = require('react-native');
  return { SkUyanisEkrani: () => <V testID="sk-uyanis-ekrani" /> };
});

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkNavigator from '../../src/navigations/SkNavigator';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import { useFlagsStore } from '../../src/store/flagsStore';
import { YOL_TABANI, yolTablosu } from '../../src/sk/kabuk/yol';
import { ONBOARDING_ROTASI } from '../../src/sk/ekranlar/rehber/rotalar';
import { uyanisProbu } from '../../src/sk/uyanis/servis/kayit';
import { VURUSLAR } from '../../src/sk/uyanis/cekirdek/vuruslar';

const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');

test('çekmece ONBOARDING → A-23 turu; uyanış çekmece yolu değil (tabanda boş kök)', () => {
  expect(YOL_TABANI.onboarding).toHaveProperty('bos');
  expect(yolTablosu().onboarding).toEqual({ rota: ONBOARDING_ROTASI });
  expect(ONBOARDING_ROTASI).toBe('SkRehberOnboarding');
});

test('dev probe: vuruş seçiliyse kabuk kurulunca uyanış (SkUyanis) BİR KEZ itilir, seçilen vuruştan başlar', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem('sk_dev_beat', VURUSLAR[1]);
  useSkDurum.setState({
    mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', proPiyasa: 'BTC', rayCipi: {}, dunya: 'terminal',
    tekrarBasis: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 }, tepeye: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 },
    cekmeceAcik: false, sonDunyaDegisimi: undefined, sonTekrarBasis: {},
  });
  useFlagsStore.setState({ kabuk: 'sk' });
  const ref = createNavigationContainerRef<Record<string, undefined>>();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer ref={ref}>
        <SkNavigator />
      </NavigationContainer>,
    );
  });
  await act(async () => { await new Promise(res => setTimeout(res, 100)); });
  // Rota yığında kayıtlı ve probe onu açtı: şu anki ekran uyanış.
  expect(ref.getCurrentRoute()?.name).toBe('SkUyanis');
  expect(bul(r, 'sk-uyanis-ekrani').length).toBe(1);
  expect(uyanisProbu.baslangic()).toBe(VURUSLAR[1]);
  // Kökten bir daha kurulsa da ikinci kez itilmez (süreç başına bir kez).
  await act(async () => { ref.navigate('SkKok' as never); });
  await act(async () => { await new Promise(res => setTimeout(res, 100)); });
  expect(ref.getCurrentRoute()?.name).not.toBe('SkUyanis');
  act(() => r.unmount());
});
