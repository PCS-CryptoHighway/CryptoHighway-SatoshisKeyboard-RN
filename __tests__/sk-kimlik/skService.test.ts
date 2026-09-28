/**
 * A-3 · SK sözleşmesi: /config/flags eşlemesi, bootstrap düşüşü, sürüm kapısı.
 */
jest.mock('../../src/services/apiClient', () => ({
  apiClient: { get: jest.fn() },
}));

import { apiClient } from '../../src/services/apiClient';
import {
  androidGuncellemeGerekli,
  getBootstrap,
  getUserFlags,
  surumKarsilastir,
} from '../../src/services/sk/sk.service';

const get = apiClient.get as jest.Mock;
beforeEach(() => {
  get.mockReset();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

test('/config/flags → { key: enabled }', async () => {
  get.mockResolvedValue({
    data: { SK_WALLET_ENABLED: { enabled: true, payload: {} }, ADS_ENABLED: { enabled: false } },
    error: undefined,
  });
  expect(await getUserFlags()).toEqual({ SK_WALLET_ENABLED: true, ADS_ENABLED: false });
  expect(get).toHaveBeenCalledWith('/config/flags');
});

test('bootstrap 404 (şemsiye kapalı) → undefined, uydurulmaz', async () => {
  get.mockResolvedValue({ data: undefined, error: { status: 404, message: 'Not Found' } });
  expect(await getBootstrap()).toBeUndefined();
  expect(get).toHaveBeenCalledWith('/sk/bootstrap');
});

test('sürüm karşılaştırma sayısal', () => {
  expect(surumKarsilastir('1.2.10', '1.10.0')).toBe(-1);
  expect(surumKarsilastir('2.0.0', '2.0')).toBe(0);
  expect(surumKarsilastir('2.0.1', '2.0.0')).toBe(1);
});

test('android alanı yoksa sürüm kapısı "bilinmiyor"', () => {
  const b = { time: { iso: '', epochMs: 0 }, globalFlags: {}, ios: null };
  expect(androidGuncellemeGerekli(b, '1.0.0')).toBeNull();
  expect(androidGuncellemeGerekli(undefined, '1.0.0')).toBeNull();
  expect(androidGuncellemeGerekli({ ...b, android: { minVersion: '2.0.0', currentVersion: '2.0.0' } }, '1.0.0')).toBe(true);
  expect(androidGuncellemeGerekli({ ...b, android: { minVersion: '2.0.0', currentVersion: '2.0.0' } }, '2.0.0')).toBe(false);
});
