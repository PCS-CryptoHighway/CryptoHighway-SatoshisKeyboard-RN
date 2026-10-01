/**
 * Bildirim kancası ölçümü (`src/hook/usePushNotification.ts`, 1.3 alanı).
 *
 * Ölçümde (d8427f9) altı test `test.failing`di: istenen sözleşme, 1.3 kodu
 * çiğniyordu. Onarım (sk-push-onarim) `.failing`i düşürdü; artık sıradan
 * `test` ve yeşil. Bağlama (RootNavigator) ölçümü: `baglama.test.tsx`.
 *
 * Kaynak (salt okundu): Server `sk` › `preference.service.ts`
 * (`DEFAULT_ALLOWED_TOPICS` MARKETING içermez; POST tam upsert = konuları
 * EZER) · iOS `sk` › `StartView.registerDeviceIfNotificationsAlreadyGranted`
 * (açılışta yalnız cihaz kaydı, izin sorulmaz, tercih yazılmaz).
 */
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({}) }));
jest.mock('../../src/utils/logger', () => {
  const sessiz = { info: () => {}, warn: () => {}, error: () => {}, debug: () => {} };
  return { createUILogger: () => sessiz };
});
jest.mock('../../src/services/notification/notification.service', () => ({
  registerDevice: jest.fn(async () => ({ success: true })),
  updateNotificationPreferences: jest.fn(async () => ({ success: true })),
  getNotificationPreferences: jest.fn(),
}));

import React from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RNLocalize from 'react-native-localize';
import DeviceInfo from 'react-native-device-info';
import {
  getMessaging,
  getToken,
  onTokenRefresh,
} from '@react-native-firebase/messaging';
import { usePushNotification } from '../../src/hook/usePushNotification';
import {
  getNotificationPreferences,
  registerDevice,
  updateNotificationPreferences,
} from '../../src/services/notification/notification.service';

const UID = 'oyuncu-1';
const TOKEN = 'fcm-tok-1';
/** Server `utils/time.ts` › `localeSchema` · `timezoneSchema` (birebir). */
const SERVER_LOCALE = /^[a-z]{2,3}(-[A-Z]{2})?$/;
const SERVER_TIMEZONE = /^[A-Za-z_]+\/[A-Za-z_]+(?:\/[A-Za-z_]+)?$/;

const Olcer = ({ uid }: { uid?: string }) => {
  usePushNotification(uid);
  return null;
};

const kur = async ({ uid }: { uid?: string } = { uid: UID }) => {
  const qc = new QueryClient();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <Olcer uid={uid} />
      </QueryClientProvider>,
    );
  });
  // init zinciri: izin → token → AsyncStorage → istekler
  await act(async () => {
    await new Promise<void>(res => setImmediate(() => res()));
  });
  return r;
};

/** Sunucudaki gerçek tercih: oyuncu Ayarlar'dan SEÇMİŞ. */
const sunucuTercihi = (t: { pushEnabled: boolean; allowedTopics: string[] }) =>
  (getNotificationPreferences as jest.Mock).mockResolvedValue({
    locale: 'en-US',
    timezone: 'Europe/Paris',
    ...t,
  });

const yazilanTercihler = () =>
  (updateNotificationPreferences as jest.Mock).mock.calls.map(c => c[0]);

let istek: jest.SpyInstance;
let casuslar: jest.SpyInstance[] = [];

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  Object.defineProperty(Platform, 'OS', { get: () => 'android', configurable: true });
  Object.defineProperty(Platform, 'Version', { get: () => 33, configurable: true });
  istek = jest
    .spyOn(PermissionsAndroid, 'request')
    .mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);
  casuslar = [istek, jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(true)];
  // Kurulum sahtesinin `messaging` nesnesi `onMessage` taşımıyor; kanca onu
  // nesne üstünden çağırır. Yoksa efekt patlar ve her `.failing` YANLIŞ
  // sebeple "geçer" (ölçüldü).
  (getMessaging as jest.Mock).mockReturnValue({ onMessage: jest.fn(() => jest.fn()) });
  (onTokenRefresh as jest.Mock).mockReturnValue(jest.fn());
  (getToken as jest.Mock).mockResolvedValue(TOKEN);
  sunucuTercihi({ pushEnabled: true, allowedTopics: ['TRADE', 'SIGNAL'] });
});

afterEach(() => {
  casuslar.forEach(c => c.mockRestore());
});

// ── Bugün de doğru olan (onarım bunu korumalı) ──────────────────────────
test('izin + token → cihaz /notifications/devices/register ile kaydedilir', async () => {
  const r = await kur();
  expect(registerDevice).toHaveBeenCalledTimes(1);
  expect(registerDevice).toHaveBeenCalledWith(
    expect.objectContaining({ token: TOKEN, platform: 'ANDROID' }),
  );
  r.unmount();
});

test('oturum yok → hiçbir istek yok', async () => {
  const r = await kur({});
  expect(registerDevice).not.toHaveBeenCalled();
  expect(updateNotificationPreferences).not.toHaveBeenCalled();
  r.unmount();
});

// ── İstenen sözleşme (ölçümde `.failing`, onarımla yeşil) ───────────────
test('MARKETING istemciden asla varsayılan açılmaz', async () => {
  const r = await kur();
  for (const p of yazilanTercihler()) {
    expect(p.allowedTopics).not.toContain('MARKETING');
  }
  r.unmount();
});

test('oyuncunun konu seçimi (SIGNAL dahil) senkronda korunur', async () => {
  const r = await kur();
  for (const p of yazilanTercihler()) {
    expect([...p.allowedTopics].sort()).toEqual(['SIGNAL', 'TRADE']);
  }
  r.unmount();
});

test('OS izni oyuncunun uygulama içi ana anahtarını ezmez', async () => {
  // Oyuncu Ayarlar'dan "bildirim yok" demiş; OS izni ise açık.
  sunucuTercihi({ pushEnabled: false, allowedTopics: ['TRADE', 'SIGNAL'] });
  const r = await kur();
  for (const p of yazilanTercihler()) {
    expect(p.pushEnabled).toBe(false);
  }
  r.unmount();
});

test('açılışta sistem izin diyaloğu açılmaz (istek yalnız primer\'dan)', async () => {
  const r = await kur();
  expect(istek).not.toHaveBeenCalled();
  r.unmount();
});

test('saat dilimi uydurulmaz (UTC → Europe/Istanbul değil)', async () => {
  // Ölçüm `timezone: 'UTC'` bekliyordu; ham `UTC` Server `timezoneSchema`ya
  // takılır (A-15 sözleşme testi ölçtü) → kayıt 400 düşerdi. Tek kural
  // (KARAR 29(d)): A-15'in `saatDilimi()`si — aynı bölgenin IANA adı `Etc/UTC`.
  casuslar.push(jest.spyOn(RNLocalize, 'getTimeZone').mockReturnValue('UTC'));
  const r = await kur();
  const { timezone } = (registerDevice as jest.Mock).mock.calls[0][0];
  expect(timezone).toBe('Etc/UTC');
  expect(timezone).toMatch(SERVER_TIMEZONE);
  r.unmount();
});

test('saat dilimi okunamazsa alan GÖNDERİLMEZ (uydurulmaz)', async () => {
  casuslar.push(jest.spyOn(RNLocalize, 'getTimeZone').mockReturnValue(''));
  const r = await kur();
  expect((registerDevice as jest.Mock).mock.calls[0][0]).not.toHaveProperty('timezone');
  r.unmount();
});

test('sürüm gerçek (sabit 1.0.0 değil)', async () => {
  casuslar.push(jest.spyOn(DeviceInfo, 'getVersion').mockReturnValue('2.0.7'));
  const r = await kur();
  expect(registerDevice).toHaveBeenCalledWith(expect.objectContaining({ appVersion: '2.0.7' }));
  r.unmount();
});

test('locale Server\'ın kabul ettiği biçimde (zh-Hans-CN → 400 olmaz)', async () => {
  casuslar.push(
    jest.spyOn(RNLocalize, 'getLocales').mockReturnValue([
      { countryCode: 'CN', languageTag: 'zh-Hans-CN', languageCode: 'zh', isRTL: false },
    ]),
  );
  const r = await kur();
  const { locale } = (registerDevice as jest.Mock).mock.calls[0][0];
  expect(locale).toMatch(SERVER_LOCALE);
  r.unmount();
});

test('tercih ucu (/notifications/preferences) kancadan HİÇ çağrılmaz', async () => {
  const r = await kur();
  expect(registerDevice).toHaveBeenCalledTimes(1);
  expect(updateNotificationPreferences).not.toHaveBeenCalled();
  r.unmount();
});

test('izin yok → kayıt yok, diyalog yok, tercih yok (0 istek)', async () => {
  (PermissionsAndroid.check as unknown as jest.Mock).mockResolvedValue(false);
  const r = await kur();
  expect(registerDevice).not.toHaveBeenCalled();
  expect(updateNotificationPreferences).not.toHaveBeenCalled();
  expect(istek).not.toHaveBeenCalled();
  r.unmount();
});

test('token yenilenince (izin varken) yeni token kaydedilir', async () => {
  const r = await kur();
  const dinleyici = (onTokenRefresh as jest.Mock).mock.calls[0][1];
  await act(async () => {
    await dinleyici('fcm-tok-2');
  });
  expect(registerDevice).toHaveBeenLastCalledWith(expect.objectContaining({ token: 'fcm-tok-2' }));
  expect(updateNotificationPreferences).not.toHaveBeenCalled();
  r.unmount();
});
