/**
 * A-17 · defterler A-13 kancasıyla kayıtlı mı — uçtan uca.
 * Gerçek `SkNavigator` (ağır CH kökleri `kayit.test` gibi yer tutucu); ağ
 * yerine `apiClient` sahtesi HATA döner (ekran "okuyamadım" hâlinde açılır —
 * burada ölçülen kayıt ve varış, veri değil; veri hâlleri ekran testlerinde).
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({
  language: 'en',
  t: (k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? k,
}));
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
// RN-2: `kayit.ts` 12 grubu yükler → mağaza › `caravan.service` açılışta `new ApiClient`; sahte yalnız sınıfı yüklenebilir kılar (davranış yok).
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: () => Promise.resolve({ data: undefined, error: { status: 503, message: 'offline' } }),
    post: () => Promise.resolve({ data: undefined, error: { status: 503, message: 'offline' } }),
  },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkNavigator from '../../src/navigations/SkNavigator';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import { useFlagsStore } from '../../src/store/flagsStore';
import { YOL_TABANI, bosKok, rnHedefi, yolYurut } from '../../src/sk/kabuk/yol';
import { SK_YOLLAR, yolAdi } from '../../src/sk/kabuk/sozlesme';
import { kayitDenetimi, skGruplari } from '../../src/sk/ekranlar/kayit';
import { rotalar } from '../../src/sk/ekranlar/defterler/rotalar';

/** A-17'nin sahip olduğu yollar (ANDROID-PARITE §1.3 #48–53) → ekranın kök testID'si. */
const DEFTERLER: Record<string, string> = {
  honestPart: 'sk-defter-proving',
  dayLedger: 'sk-defter-gun-defteri',
  recordHall: 'sk-defter-recordhall',
  kazanimDolabi: 'sk-defter-dolap',
  kazanimSicili: 'sk-defter-sicil',
  kanitKozmetikleri: 'sk-defter-kanit',
};

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const navRef = createNavigationContainerRef();
const kur = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer ref={navRef}>
        <SkNavigator />
      </NavigationContainer>,
    );
  });
  son = r;
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props?.testID === id && typeof n.type === 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const bekle = () => act(async () => { await new Promise(res => setTimeout(res, 250)); });
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  expect(n).toBeDefined();
  await act(async () => { n.props.onClick ? n.props.onClick() : n.props.onPress?.(); });
  await bekle();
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

test('kayıt: yalnız A-17 yolları, hepsi tabanda boş kökken açılır; denetim temiz; devir yok', () => {
  expect(Object.keys(rotalar.yollar).sort()).toEqual(Object.keys(DEFTERLER).sort());
  expect(rotalar.devralir ?? []).toEqual([]);
  for (const yol of Object.keys(DEFTERLER)) {
    expect(SK_YOLLAR).toContain(yol);
    expect(YOL_TABANI[yol as keyof typeof YOL_TABANI]).toHaveProperty('bos');
    expect(rnHedefi(yol as never)).toEqual(rotalar.yollar[yol as keyof typeof rotalar.yollar]);
    expect(bosKok(yol as never)).toBeUndefined();
    expect(rotalar.ekranlar.some(e => e.ad === rnHedefi(yol as never)?.rota)).toBe(true);
  }
  for (const e of rotalar.ekranlar) expect(e.ad).toMatch(/^SkDefterler[A-Z]/);
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
});

test.each(Object.entries(DEFTERLER))('yolYurut(%s) gerçek ekrana iter, boş köke değil', async (yol, kokId) => {
  const r = await kur();
  await act(async () => { yolYurut(yol as never, navRef as never); });
  await bekle();
  expect(var_(r, kokId)).toBe(true);
  expect(var_(r, `sk-bos-kok-${yol}`)).toBe(false);
});

test.each(Object.entries(DEFTERLER).filter(([yol]) => yol !== 'honestPart'))(
  'çekmece satırı (%s) → defter ekranı',
  async (yol, kokId) => {
    const ad = yolAdi(yol as never)!.ad;
    const r = await kur();
    await bas(r, 'sk-cekmece-ac');
    await bas(r, `sk-cekmece-${ad}`);
    expect(var_(r, kokId)).toBe(true);
    await bas(r, `${kokId}-geri`);
    expect(var_(r, kokId)).toBe(false);
  },
);
