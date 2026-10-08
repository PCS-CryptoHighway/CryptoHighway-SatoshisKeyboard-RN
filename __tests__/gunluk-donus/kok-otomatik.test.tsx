/**
 * Daily Return kökü — otomatik açılış (Blok 115; iOS ebcd7751 `DailyReturnSceneHost.tryAutoPresent`).
 */
import React from 'react';

const mockIstekler: string[] = [];
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => {
      mockIstekler.push(`GET ${yol}`);
      return new Promise(() => undefined);
    },
    post: () => new Promise(() => undefined),
  },
}));
jest.mock('../../src/providers/QueryProvider', () => ({
  queryClient: { invalidateQueries: jest.fn(), getQueryData: jest.fn(), prefetchQuery: jest.fn(() => Promise.resolve()) },
}));
let mockRota: string | undefined = 'Activity';
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), getCurrentRoute: () => (mockRota ? { name: mockRota } : undefined) }),
}));
jest.mock('../../src/sk/ekranlar/gunlukDonus/GunlukDonusSahnesi', () => ({ GunlukDonusSahnesi: () => null }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { AppState, type AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GunlukDonusKoku } from '../../src/sk/ekranlar/gunlukDonus/GunlukDonusKoku';
import { useGunlukDonus } from '../../src/store/gunlukDonusStore';
import { gunlukDonusEvCoz } from '../../src/services/gunlukDonus/gunlukDonus.service';
import { useTorenKuyrugu } from '../../src/sk/ekranlar/ilerleme/durum';
import { useYasal } from '../../src/sk/uyanis/yasal/yasal';
import { useSkDurum } from '../../src/sk/kabuk/durum';

const BUGUN = { dateKey: '2026-10-08', cycleDay: 3, claimable: true, claimed: false, nextClaimAt: null, rewardEligible: true };
const EV = { available: true, serverNow: '2026-10-08T10:00:00.000Z', today: BUGUN, streak: { current: 2, longest: 4 }, track: [] };
const ev = (today: object = {}, ek: object = {}) => gunlukDonusEvCoz({ ...EV, ...ek, today: { ...BUGUN, ...today } })!;
const TOREN = { id: 't', ust: '', baslik: '', aciklama: '', renk: { rol: 'vurgu' as const }, kilometreTasi: false };

let agac: ReactTestRenderer.ReactTestRenderer | undefined;
let onPlan: ((d: AppStateStatus) => void) | undefined;
beforeEach(async () => {
  jest.useFakeTimers();
  mockIstekler.length = 0;
  mockRota = 'Activity';
  await AsyncStorage.clear();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_t, h) => {
    onPlan = h as (d: AppStateStatus) => void;
    return { remove: jest.fn() } as never;
  });
  useTorenKuyrugu.setState({ kuyruk: [] });
  useYasal.setState({ acik: false });
  useSkDurum.setState({ cekmeceAcik: false });
  useGunlukDonus.setState({
    home: undefined,
    sahneAcik: false,
    sonOkuma: Date.now(),
    otomatikGosterilen: '',
    kayitlarOkundu: false,
    bekleyenSunum: undefined,
  });
});
afterEach(() => {
  act(() => agac?.unmount());
  agac = undefined;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const kur = async (home = ev()) => {
  useGunlukDonus.setState({ home });
  await act(async () => {
    agac = ReactTestRenderer.create(<GunlukDonusKoku />);
  });
};
const ilerle = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};
const acik = () => useGunlukDonus.getState().sahneAcik;

describe('otomatik açılış', () => {
  it('toplanabilir gün: 0.6–0.8 sn sonra bir kez açılır; gösterim sunucu dateKey ile kaydedilir', async () => {
    await kur();
    expect(acik()).toBe(false);
    await ilerle(800);
    expect(acik()).toBe(true);
    expect(useGunlukDonus.getState().otomatikGosterilen).toBe('2026-10-08');
    expect(await AsyncStorage.getItem('dailyReturnAutoShownDay')).toBe('2026-10-08');
    // Aynı gün ikinci kez açılmaz.
    act(() => useGunlukDonus.setState({ sahneAcik: false, home: ev() }));
    await ilerle(5000);
    expect(acik()).toBe(false);
  });

  it('kayıtlı gün aynıysa açılmaz; yeni günde açılır', async () => {
    await AsyncStorage.setItem('dailyReturnAutoShownDay', '2026-10-08');
    await kur();
    await ilerle(3000);
    expect(acik()).toBe(false);
    act(() => useGunlukDonus.setState({ home: ev({ dateKey: '2026-10-09' }) }));
    await ilerle(600);
    expect(acik()).toBe(true);
  });

  it('kalıcı kayıt okunamadan karar verilmez (aynı gün ikinci kez açılmasın)', async () => {
    const asil = useGunlukDonus.getState().kayitlariOku;
    useGunlukDonus.setState({ kayitlariOku: () => new Promise(() => undefined) });
    try {
      await kur();
      await ilerle(800 + 2000 * 5);
      expect(acik()).toBe(false);
      expect(useGunlukDonus.getState().kayitlarOkundu).toBe(false);
    } finally {
      useGunlukDonus.setState({ kayitlariOku: asil });
    }
  });

  it('kalıcı koşul tutmazsa (toplayamayan hesap · alınmış · kapalı) açılmaz', async () => {
    for (const h of [ev({ rewardEligible: false }), ev({ claimable: false, claimed: true }), ev({}, { available: false })]) {
      await kur(h);
      await ilerle(5000);
      expect(acik()).toBe(false);
      act(() => agac?.unmount());
    }
  });

  it('tören varken bekler (2 sn aralık); tören bitince açılır', async () => {
    useTorenKuyrugu.setState({ kuyruk: [TOREN] });
    await kur();
    await ilerle(800 + 2000 * 3);
    expect(acik()).toBe(false);
    act(() => useTorenKuyrugu.setState({ kuyruk: [] }));
    await ilerle(2000);
    expect(acik()).toBe(true);
  });

  it('LFA oyunundayken ASLA; 15 denemeden sonra vazgeçer (Activity kartı devralır)', async () => {
    mockRota = 'LFAMiniScreen';
    await kur();
    await ilerle(800 + 2000 * 15);
    expect(acik()).toBe(false);
    mockRota = 'Activity';
    await ilerle(2000 * 3);
    expect(acik()).toBe(false);
  });

  it('yasal uyarı ya da çekmece açıkken bekler', async () => {
    useYasal.setState({ acik: true });
    await kur();
    await ilerle(800 + 2000);
    expect(acik()).toBe(false);
    act(() => {
      useYasal.setState({ acik: false });
      useSkDurum.setState({ cekmeceAcik: true });
    });
    await ilerle(2000);
    expect(acik()).toBe(false);
    act(() => useSkDurum.setState({ cekmeceAcik: false }));
    await ilerle(2000);
    expect(acik()).toBe(true);
  });

  it('ön plana dönüş: okuma tazelenir ve 1 sn sonra yeniden denenir', async () => {
    mockRota = 'LFA';
    await kur();
    await ilerle(800 + 2000 * 16);
    expect(acik()).toBe(false);
    mockRota = 'Activity';
    useGunlukDonus.setState({ sonOkuma: Date.now() - 61_000 });
    mockIstekler.length = 0;
    act(() => onPlan?.('active'));
    expect(mockIstekler).toContain('GET /daily-return/home');
    await ilerle(999);
    expect(acik()).toBe(false);
    await ilerle(1);
    expect(acik()).toBe(true);
  });

  it('60 sn devrilme denetimi: gün devrildiyse yeniden okur', async () => {
    const refetch = jest.fn();
    useGunlukDonus.setState({ refetchIfDayRolled: refetch });
    await kur(ev({ claimable: false, claimed: true }));
    await ilerle(59_999);
    expect(refetch).not.toHaveBeenCalled();
    await ilerle(1);
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
