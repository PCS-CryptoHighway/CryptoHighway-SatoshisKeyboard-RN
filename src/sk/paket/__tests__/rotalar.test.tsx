/**
 * A-24 · A-13 kaydı: `src/sk/ekranlar/paket/rotalar.ts` → `skPacks` boş
 * kökten gerçek ekrana. Ölçülen: kayıt denetimi temiz, taban değişmedi,
 * bileşen yükleme sırasından bağımsız çözülüyor, ve UÇTAN UCA gerçek
 * `SkNavigator`: Keyboard › Workshop › PACKS çipi `SkPaketlerEkrani`ni açar
 * (boş kök değil). Ağır CH kökleri `kabuk.test`/`kayit.test` gibi yer tutucu.
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('@env', () => ({ API_URL: undefined }), { virtual: true });
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
const bos = (id: string) => () => <View testID={id} />;
jest.mock('../../../screens/LFAScreen', () => bos('ch-lfa'));
jest.mock('../../../screens/ProScreen', () => bos('ch-pro'));
jest.mock('../../../screens/TerminalScreen', () => bos('ch-terminal'));
jest.mock('../../../screens/ActivityScreen', () => bos('ch-activity'));
jest.mock('../../../navigations/ProfileNavigator', () => bos('ch-profile'));
jest.mock('../../../screens/LockScreen', () => () => null);
jest.mock('../../../screens/MineRiftScreen', () => () => null);
jest.mock('../../../screens/LimitOrderScreen', () => () => null);
jest.mock('../../../screens/LastTransactionScreen', () => () => null);
jest.mock('../../../screens/SwapDetailScreen', () => () => null);
jest.mock('../../../screens/PnlAnalysis', () => () => null);
jest.mock('../../../screens/LeaderboardScreen', () => () => null);
jest.mock('../../../screens/MergeFallScreen', () => () => null);
jest.mock('../../../screens/TerminalProScreen/TradePairDetailScreen', () => () => null);
jest.mock('../../../screens/CreateOrderScreen', () => () => null);
jest.mock('../../../screens/LFAMiniScreen', () => () => null);
jest.mock('../../../screens/LFALaserScreen', () => () => null);
jest.mock('../../../screens/LfaEquipmentScreen', () => () => null);
jest.mock('../../../components/GlobalHeader', () => () => null);
jest.mock('../../../components/UnityGameLayer', () => () => null);
jest.mock('../../../components/Avatar', () => () => null);
jest.mock('../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));
jest.mock('../../kabuk/ustBarOzeti', () => ({
  useUstBarOzeti: () => ({ avatarUrl: '', para: '-', gold: '-', h2o: '-', seri: 0, okunmamis: 0, bagli: false, cevrimici: 0 }),
  useUstBarTazele: () => jest.fn(),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkNavigator from '../../../navigations/SkNavigator';
import { useSkDurum } from '../../kabuk/durum';
import { useFlagsStore } from '../../../store/flagsStore';
import { YOL_TABANI, bosKok, rnHedefi, yolEkraniVarMi, yolTablosu } from '../../kabuk/yol';
import { SK_YOLLAR, icindeAcilir } from '../../kabuk/sozlesme';
import { SK_KABUK_ROTALARI, grupEkranlari, kayitDenetimi, skGruplari } from '../../ekranlar/kayit';
import { SK_PAKET_ROTASI } from '../../ekranlar/paket/rotalar';
import { SkPaketlerEkrani } from '../SkPaketlerKoku';
import { paketDeposu } from '../servis';

describe('paket grubu kaydı', () => {
  it('denetim temiz; tek yol skPacks → SkPaketPacks; ad kabuğun adlarından ayrı', () => {
    expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
    const g = skGruplari().paket;
    expect(g.yollar).toEqual({ skPacks: { rota: SK_PAKET_ROTASI } });
    expect(g.ekranlar.map(e => e.ad)).toEqual([SK_PAKET_ROTASI]);
    expect(g.devralir).toBeUndefined();
    expect(SK_YOLLAR).toContain('skPacks');
    expect(SK_KABUK_ROTALARI).not.toContain(SK_PAKET_ROTASI);
  });

  it('taban değişmedi (boş kök, ⓘ packs.odds); birleşik tablo gerçek ekrana açıyor', () => {
    expect(YOL_TABANI.skPacks).toEqual(expect.objectContaining({ bilgi: 'packs.odds' }));
    expect(YOL_TABANI.skPacks).toHaveProperty('bos');
    expect(rnHedefi('skPacks')).toEqual({ rota: SK_PAKET_ROTASI });
    expect(bosKok('skPacks')).toBeUndefined();
    expect(yolEkraniVarMi('skPacks')).toBe(true);
    // c9ac0ed (iOS 7a022985 I4-K2): kabuk 84 yol (+6 dürüst kök); kabuk sayım nöbeti de 84.
    expect(Object.keys(yolTablosu())).toHaveLength(91); // birlesim-6: +dailyQuests +4 Train · sk-rn-sk-streak: +skStreak · X151: +openSourceLicenses
  });

  it('kayıtlı bileşen paket ekranının kendisi; yığına giden listede', () => {
    const e = grupEkranlari().find(x => x.ad === SK_PAKET_ROTASI);
    expect(e?.component).toBe(SkPaketlerEkrani);
    expect(e?.options).toEqual({ animation: 'slide_from_right' });
  });

  it('yükleme sırasından bağımsız: paket ekranı kayıttan ÖNCE yüklense de bileşen çözülür', () => {
    jest.isolateModules(() => {
      const ekran = require('../SkPaketlerKoku').SkPaketlerEkrani;
      const kayit = require('../../ekranlar/kayit');
      const e = kayit.grupEkranlari().find((x: { ad: string }) => x.ad === SK_PAKET_ROTASI);
      expect(ekran).toBeDefined();
      expect(e.component).toBe(ekran);
    });
  });
});

describe('uçtan uca: gerçek SkNavigator', () => {
  let son: ReactTestRenderer.ReactTestRenderer | undefined;
  // gcTime sonsuz + temizlik: react-query'nin 5 dk'lık çöp sayacı jest'i açık tutmasın
  // (ölçüldü: test 1,3 sn'de geçiyor, süreç sayaç yüzünden çıkmıyordu).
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
    await act(async () => {
      n.props.onClick ? n.props.onClick() : n.props.onPress?.();
    });
    await act(async () => {
      await new Promise(res => setTimeout(res, 250));
    });
  };

  beforeEach(async () => {
    await AsyncStorage.clear();
    paketDeposu.getState().sifirla();
    useSkDurum.setState({
      mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', proPiyasa: 'BTC', rayCipi: {}, dunya: 'keyboard',
      tekrarBasis: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 }, tepeye: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 },
      cekmeceAcik: false, sonDunyaDegisimi: undefined, sonTekrarBasis: {},
    });
    useFlagsStore.setState({ kabuk: 'sk' });
  });
  afterEach(() => {
    act(() => son?.unmount());
    son = undefined;
    qc.clear();
  });

  it('Keyboard › Workshop › PACKS → paket ekranı (boş kök değil); dürüst OFFLINE satırı; geri döner', async () => {
    // iOS kümesinde dünya içi yol; RN'de gerçek ekranlı çip İTER (A-13 açık notu).
    expect(icindeAcilir('skPacks')).toBe(true);
    const r = await kur();
    expect(var_(r, 'sk-cip-PACKS')).toBe(true);
    await bas(r, 'sk-cip-PACKS');
    expect(var_(r, 'sk-paketler')).toBe(true);
    expect(var_(r, 'sk-bos-kok-skPacks')).toBe(false);
    // Bu testte API adresi yok → servis OFFLINE der, istek atmaz, uydurmaz.
    const durum = bul(r, 'sk-paket-durum')[0];
    expect([durum.props.children].flat().join('')).toBe('OFFLINE — packs open when the server is reachable.');
    await bas(r, 'sk-paket-geri');
    expect(var_(r, 'sk-paketler')).toBe(false);
  });
});
