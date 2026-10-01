/**
 * Bildirim kancasının BAĞLANMASI — gerçek `RootNavigator` (A-3/A-10 kök
 * katmanı) + gerçek kanca; yalnız ağır kökler ve ağ uçları sahte.
 *
 * Ölçülen (orkestra kabulü): oturum açılınca BİR kez `devices/register`;
 * kabuk değişimi yeniden kaydetmez; izin yokken 0 istek; tercih ucu hiç
 * çağrılmaz; sistem izin diyaloğu açılışta hiç açılmaz; oturum yokken 0.
 * `fb49ccb`den beri kanca hiçbir yerde bağlı değildi (Android push 0).
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../../src/services/sk/sk.service', () => ({
  getBootstrap: jest.fn().mockResolvedValue(undefined),
  getUserFlags: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../../src/services/notification/notification.service', () => ({
  registerDevice: jest.fn(async () => ({ success: true })),
  updateNotificationPreferences: jest.fn(async () => ({ success: true })),
}));
jest.mock('../../src/utils/logger', () => {
  const sessiz = { info: () => {}, warn: () => {}, error: () => {}, debug: () => {} };
  return { createUILogger: () => sessiz };
});
jest.mock('../../src/navigations/MainNavigator', () => {
  const { View } = require('react-native');
  return () => <View testID="classic-kok" />;
});
jest.mock('../../src/navigations/SkNavigator', () => {
  const { View } = require('react-native');
  return () => <View testID="sk-kok" />;
});
jest.mock('../../src/sk/kabuk/SkYeniKabukKarti', () => ({ SkYeniKabukKarti: () => null }));
jest.mock('../../src/navigations/AuthNavigator', () => {
  const { View } = require('react-native');
  return () => <View testID="auth-kok" />;
});
jest.mock('../../src/navigations/AdminNavigator', () => () => null);
jest.mock('../../src/components/Admin/FloatingAdminSwitch', () => () => null);
jest.mock('../../src/screens/LockScreen', () => () => null);
jest.mock('../../src/screens/Legal/TermsOfUseScreen', () => () => null);
jest.mock('../../src/screens/Legal/PrivacyPolicyScreen', () => () => null);
jest.mock('react-native-device-info', () => ({ getVersion: () => '2.0.0' }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));

import React from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getToken } from '@react-native-firebase/messaging';
import RootNavigator from '../../src/navigations/RootNavigator';
import { useAuthStore } from '../../src/store/authStore';
import { useFlagsStore } from '../../src/store/flagsStore';
import {
  registerDevice,
  updateNotificationPreferences,
} from '../../src/services/notification/notification.service';

const TOKEN = 'fcm-tok-1';
const oturum = (uid: string | null) =>
  useAuthStore.setState({
    isAuthenticated: uid != null,
    user: (uid ? { uid } : null) as never,
  });

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const bekle = () => act(async () => new Promise<void>(res => setImmediate(() => res())));
const kur = async () => {
  const qc = new QueryClient();
  await act(async () => {
    son = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </QueryClientProvider>,
    );
  });
  await bekle();
  return son!;
};

let istek: jest.SpyInstance;
let denetim: jest.SpyInstance;

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  useFlagsStore.setState({ kabuk: 'classic', userFlags: undefined, globalFlags: undefined });
  Object.defineProperty(Platform, 'OS', { get: () => 'android', configurable: true });
  Object.defineProperty(Platform, 'Version', { get: () => 33, configurable: true });
  istek = jest.spyOn(PermissionsAndroid, 'request').mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);
  denetim = jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(true);
  (getToken as jest.Mock).mockResolvedValue(TOKEN);
  oturum('oyuncu-1');
});

afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
  istek.mockRestore();
  denetim.mockRestore();
});

test('oturum açık + izin var → açılışta BİR kez devices/register; tercih 0; diyalog 0', async () => {
  await kur();
  expect(registerDevice).toHaveBeenCalledTimes(1);
  expect(registerDevice).toHaveBeenCalledWith(
    expect.objectContaining({ token: TOKEN, platform: 'ANDROID', appVersion: '2.0.0' }),
  );
  expect(updateNotificationPreferences).not.toHaveBeenCalled();
  expect(istek).not.toHaveBeenCalled();
});

test('kabuk değişimi (classic → sk) yeniden kaydetmez: oturum başına bir kez', async () => {
  const r = await kur();
  await act(async () => {
    await useFlagsStore.getState().kabukSec('sk');
  });
  await bekle();
  expect(r.root.findAll(n => n.props.testID === 'sk-kok').length).toBeGreaterThan(0);
  expect(registerDevice).toHaveBeenCalledTimes(1);
});

test('izin yok → 0 istek (kayıt yok, tercih yok, diyalog yok)', async () => {
  denetim.mockResolvedValue(false);
  await kur();
  expect(registerDevice).not.toHaveBeenCalled();
  expect(updateNotificationPreferences).not.toHaveBeenCalled();
  expect(istek).not.toHaveBeenCalled();
});

test('oturum yok → 0 istek', async () => {
  oturum(null);
  await kur();
  expect(registerDevice).not.toHaveBeenCalled();
  expect(updateNotificationPreferences).not.toHaveBeenCalled();
  expect(istek).not.toHaveBeenCalled();
});

test('başka hesapla yeniden giriş → o oturum için bir kayıt daha', async () => {
  await kur();
  await act(async () => oturum(null));
  await act(async () => oturum('oyuncu-2'));
  await bekle();
  expect(registerDevice).toHaveBeenCalledTimes(2);
  expect(updateNotificationPreferences).not.toHaveBeenCalled();
});
