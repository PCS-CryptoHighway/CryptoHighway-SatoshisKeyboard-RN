/**
 * A-3 · bayrak deposu: bilinmeyen = KAPALI, kaynak sırası, kabuk kapısı.
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../../src/services/sk/sk.service', () => ({
  getBootstrap: jest.fn(),
  getUserFlags: jest.fn(),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBootstrap, getUserFlags } from '../../src/services/sk/sk.service';
import {
  APPLE_OAUTH_BAYRAGI,
  BAYRAK_ONBELLEK_ANAHTARI,
  KABUK_ANAHTARI,
  bayrakAcikMi,
  useFlagsStore,
} from '../../src/store/flagsStore';

const bootstrap = (globalFlags: Record<string, boolean>) => ({
  time: { iso: '2026-09-28T00:00:00.000Z', epochMs: 0 },
  globalFlags,
  ios: null,
});

const bas = useFlagsStore.getState();
beforeEach(async () => {
  useFlagsStore.setState({ ...bas, userFlags: undefined, globalFlags: undefined, bootstrap: undefined, kabuk: 'classic' }, true);
  await AsyncStorage.clear();
  jest.mocked(getBootstrap).mockReset();
  jest.mocked(getUserFlags).mockReset();
});

const acik = (k: string) => bayrakAcikMi(useFlagsStore.getState(), k);

describe('bayraklar', () => {
  test('hiçbir şey okunmadıysa her bayrak KAPALI', () => {
    expect(acik(APPLE_OAUTH_BAYRAGI)).toBe(false);
    expect(acik('SK_WALLET_ENABLED')).toBe(false);
  });

  test('bootstrap globalFlags girişten önce okunur', async () => {
    jest.mocked(getBootstrap).mockResolvedValue(bootstrap({ [APPLE_OAUTH_BAYRAGI]: true }));
    await useFlagsStore.getState().bootstrapYukle();
    expect(acik(APPLE_OAUTH_BAYRAGI)).toBe(true);
    expect(acik('SK_WALLET_ENABLED')).toBe(false);
  });

  test('bootstrap düşerse son bilinen dünya seti silinmez', async () => {
    jest.mocked(getBootstrap).mockResolvedValueOnce(bootstrap({ X: true }));
    await useFlagsStore.getState().bootstrapYukle();
    jest.mocked(getBootstrap).mockResolvedValueOnce(undefined);
    await useFlagsStore.getState().bootstrapYukle();
    expect(acik('X')).toBe(true);
  });

  test('kullanıcı seti dünya setini ezer (allowUserIds kullanıcı başına)', async () => {
    jest.mocked(getBootstrap).mockResolvedValue(bootstrap({ SK_WALLET_ENABLED: false }));
    jest.mocked(getUserFlags).mockResolvedValue({ SK_WALLET_ENABLED: true });
    await useFlagsStore.getState().bootstrapYukle();
    await useFlagsStore.getState().kullaniciBayraklariYukle();
    expect(acik('SK_WALLET_ENABLED')).toBe(true);
    expect(await AsyncStorage.getItem(BAYRAK_ONBELLEK_ANAHTARI)).toBe(
      JSON.stringify({ SK_WALLET_ENABLED: true }),
    );
  });

  test('/config/flags düşerse önbellek geçerli; çıkışta unutulur', async () => {
    await AsyncStorage.setItem(BAYRAK_ONBELLEK_ANAHTARI, JSON.stringify({ Y: true }));
    jest.mocked(getUserFlags).mockResolvedValue(undefined);
    await useFlagsStore.getState().kullaniciBayraklariYukle();
    expect(acik('Y')).toBe(true);
    useFlagsStore.getState().kullaniciBayraklariniUnut();
    expect(acik('Y')).toBe(false);
  });
});

describe('kabuk kapısı (iOS KabukModu · sk_kabuk)', () => {
  test('kapalı doğar: varsayılan classic', async () => {
    await useFlagsStore.getState().kabukYukle();
    expect(useFlagsStore.getState().kabuk).toBe('classic');
  });

  test('kayıtlı sk okunur', async () => {
    await AsyncStorage.setItem(KABUK_ANAHTARI, 'sk');
    await useFlagsStore.getState().kabukYukle();
    expect(useFlagsStore.getState().kabuk).toBe('sk');
  });

  test('tanınmayan değer classic kalır', async () => {
    await AsyncStorage.setItem(KABUK_ANAHTARI, 'true');
    await useFlagsStore.getState().kabukYukle();
    expect(useFlagsStore.getState().kabuk).toBe('classic');
  });

  test('kabukSec kalıcı yazar', async () => {
    await useFlagsStore.getState().kabukSec('sk');
    expect(await AsyncStorage.getItem(KABUK_ANAHTARI)).toBe('sk');
  });
});
