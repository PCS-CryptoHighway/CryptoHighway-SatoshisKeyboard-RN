/**
 * A-3 · kabuk kapısının iki dalı — gerçek RootNavigator + gerçek native-stack.
 *   kapalı (classic, varsayılan) → 1.3 kökü (MainNavigator)
 *   açık   (sk)                  → boş SK kökü (SkNavigator › sk-kok)
 * Yalnız ağır kökler yer tutucuyla değişir; kapı gerçek. A-10'a kadar SkNavigator
 * gerçekti (boş iskelet); A-10 ile kök veri hook'ları (react-query, WebSocket)
 * taşıyor — kabuğun kendisi `__tests__/sk-kabuk/kabuk.test.tsx`te gerçek ağaçla
 * ölçülür, burada yer tutucu (`sk-kok`) yalnız kapının hangi kökü kurduğunu söyler.
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../../src/services/sk/sk.service', () => ({
  getBootstrap: jest.fn().mockResolvedValue(undefined),
  getUserFlags: jest.fn().mockResolvedValue(undefined),
}));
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
jest.mock('react-native-device-info', () => ({ getVersion: () => '1.0.0' }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));

import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RootNavigator from '../../src/navigations/RootNavigator';
import { useAuthStore } from '../../src/store/authStore';
import { KABUK_ANAHTARI, useFlagsStore } from '../../src/store/flagsStore';

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const kur = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>,
    );
  });
  son = r;
  return r;
};
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length > 0;

afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

beforeEach(async () => {
  await AsyncStorage.clear();
  useFlagsStore.setState({ kabuk: 'classic', userFlags: undefined, globalFlags: undefined });
  useAuthStore.setState({ isAuthenticated: true });
});

test('bayrak KAPALI (varsayılan): 1.3 kökü açılır, SK kökü yok', async () => {
  const r = await kur();
  expect(var_(r, 'classic-kok')).toBe(true);
  expect(var_(r, 'sk-kok')).toBe(false);
});

test('bayrak AÇIK (sk_kabuk=sk kayıtlı): boş SK kökü açılır, 1.3 kökü yok', async () => {
  await AsyncStorage.setItem(KABUK_ANAHTARI, 'sk');
  const r = await kur();
  expect(var_(r, 'sk-kok')).toBe(true);
  expect(var_(r, 'classic-kok')).toBe(false);
});

test('canlı geçiş: sk → classic, eski kök sökülür', async () => {
  const r = await kur();
  await act(async () => { await useFlagsStore.getState().kabukSec('sk'); });
  expect(var_(r, 'sk-kok')).toBe(true);
  await act(async () => { await useFlagsStore.getState().kabukSec('classic'); });
  expect(var_(r, 'classic-kok')).toBe(true);
  expect(var_(r, 'sk-kok')).toBe(false);
});

test('girişsiz: kabuk ne olursa olsun Auth akışı', async () => {
  useAuthStore.setState({ isAuthenticated: false });
  await AsyncStorage.setItem(KABUK_ANAHTARI, 'sk');
  const r = await kur();
  expect(var_(r, 'auth-kok')).toBe(true);
  expect(var_(r, 'sk-kok')).toBe(false);
});
