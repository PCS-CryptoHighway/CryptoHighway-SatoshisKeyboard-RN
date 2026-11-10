/**
 * Laser ekranının sıcak yolu (LFA3Store.tick + persist). Ölçüm: boşta 10 s'de 602 kare ve
 * saniyede ~60 AsyncStorage yazımı; yük altında ekran boş kalıyordu.
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../../../store/authStore', () => ({
  useAuthStore: { getState: () => ({ user: { uid: 'u1' } }) },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  KALICI_YAZIM_ARALIGI_MS,
  TICK_YAZIM_ARALIGI_MS,
  lfaKaliciBosalt,
  useLFAGameStore,
} from '../LFA3Store';

let saat = 1_000_000;
beforeEach(async () => {
  jest.useFakeTimers();
  saat = 1_000_000;
  jest.spyOn(Date, 'now').mockImplementation(() => saat);
  await lfaKaliciBosalt();
  (AsyncStorage.setItem as jest.Mock).mockClear();
  useLFAGameStore.setState({ totalCps: 0, combo: 0, lastTickTime: saat });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const kareler = (adet: number, ms = 16) => {
  for (let i = 0; i < adet; i++) {
    saat += ms;
    useLFAGameStore.getState().tick(ms / 1000);
  }
};

describe('tick (CPS 0)', () => {
  it('60 kare (~1 s) içinde store en çok bir kez değişir', () => {
    let degisim = 0;
    const birak = useLFAGameStore.subscribe(() => { degisim++; });
    kareler(60);
    birak();
    expect(TICK_YAZIM_ARALIGI_MS).toBe(1000);
    expect(degisim).toBeLessThanOrEqual(1);
  });
  it('lastTickTime yine ilerler: saniyede bir (çevrimdışı hesap için)', () => {
    const ilk = useLFAGameStore.getState().lastTickTime;
    kareler(130); // ~2,08 s
    const son = useLFAGameStore.getState().lastTickTime;
    expect(son).toBeGreaterThan(ilk);
    expect(saat - son).toBeLessThan(TICK_YAZIM_ARALIGI_MS);
  });
});

describe('tick (CPS > 0) — davranış aynı', () => {
  it('kombo her karede artar', () => {
    useLFAGameStore.setState({ totalCps: 10, combo: 0, lastTickTime: saat });
    kareler(10, 100); // 1 s
    expect(useLFAGameStore.getState().combo).toBeCloseTo(10, 5);
  });
});

describe('kalıcı yazım kısılır', () => {
  it('1 s içinde çok set → tek yazım, son durumla; süre dolmadan yazım yok', async () => {
    useLFAGameStore.setState({ totalCps: 10, lastTickTime: saat });
    kareler(30, 16);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    const sonKombo = useLFAGameStore.getState().combo;
    jest.advanceTimersByTime(KALICI_YAZIM_ARALIGI_MS);
    await Promise.resolve();
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
    const [anahtar, deger] = (AsyncStorage.setItem as jest.Mock).mock.calls[0];
    expect(anahtar).toBe('lfa-game-storage-v3-u1');
    expect(JSON.parse(deger).state.combo).toBeCloseTo(sonKombo, 5);
  });
  it('yazımlar arası en az 1 s: ilk yazımdan hemen sonraki değişiklik bir sonraki pencereyi bekler', async () => {
    useLFAGameStore.setState({ totalCps: 10, lastTickTime: saat });
    for (let i = 0; i < 30; i++) {
      kareler(1, 16);
      jest.advanceTimersByTime(16);
    }
    jest.advanceTimersByTime(KALICI_YAZIM_ARALIGI_MS - 30 * 16);
    await Promise.resolve();
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
    kareler(1, 16);
    jest.advanceTimersByTime(100);
    await Promise.resolve();
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(KALICI_YAZIM_ARALIGI_MS);
    await Promise.resolve();
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(2);
  });
  it('boşaltma bekleyen yazımı hemen yapar (arka plan geçişi)', async () => {
    useLFAGameStore.setState({ combo: 42 });
    await lfaKaliciBosalt();
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse((AsyncStorage.setItem as jest.Mock).mock.calls[0][1]).state.combo).toBe(42);
  });
});
