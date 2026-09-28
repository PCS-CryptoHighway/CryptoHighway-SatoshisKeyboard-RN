/**
 * A-3 · Apple ile giriş (Android) — bayrak ardında kapalı doğar; açıkken
 * Google'la aynı akış (var olan kullanıcı içeri, yeni kullanıcı kayda).
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../../src/services/sk/sk.service', () => ({
  getBootstrap: jest.fn(),
  getUserFlags: jest.fn(),
}));
jest.mock('../../src/services/auth/auth.service', () => ({
  signInWithApple: jest.fn(),
  checkUserExistence: jest.fn(),
}));
const mockNavigateTo = jest.fn();
jest.mock('../../src/hooks/useAppNavigation', () => ({
  useAppNavigation: () => ({ navigateTo: mockNavigateTo }),
}));

import React from 'react';
import { Platform } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { useAuthApple } from '../../src/hook/useAuthApple';
import { APPLE_OAUTH_BAYRAGI, useFlagsStore } from '../../src/store/flagsStore';
import { useAuthStore } from '../../src/store/authStore';
import { useRegistrationStore } from '../../src/store/registrationStore';
import { checkUserExistence, signInWithApple } from '../../src/services/auth/auth.service';

let sonuc: ReturnType<typeof useAuthApple>;
const Olcer = () => {
  sonuc = useAuthApple();
  return null;
};
const kur = async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(<Olcer />);
  });
  return r;
};
const isletim = (os: 'android' | 'ios') =>
  Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });

beforeEach(() => {
  isletim('android');
  useFlagsStore.setState({ userFlags: undefined, globalFlags: undefined });
  useAuthStore.setState({ user: null, isAuthenticated: false });
  useRegistrationStore.getState().clear();
  mockNavigateTo.mockReset();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

test('bayrak yok → düğme görünmez (kapalı doğar)', async () => {
  const r = await kur();
  expect(sonuc.gorunur).toBe(false);
  r.unmount();
});

test('bayrak açık + Android → görünür; iOS → görünmez (iOS kendi yerel Apple\'ını taşır)', async () => {
  useFlagsStore.setState({ globalFlags: { [APPLE_OAUTH_BAYRAGI]: true } });
  const r = await kur();
  expect(sonuc.gorunur).toBe(true);
  isletim('ios');
  await act(async () => r.update(<Olcer />));
  expect(sonuc.gorunur).toBe(false);
  r.unmount();
});

test('var olan kullanıcı → içeri', async () => {
  const user = { uid: 'u1', email: 'a@privaterelay.appleid.com', displayName: 'A', photoURL: null };
  jest.mocked(signInWithApple).mockResolvedValue({ user } as any);
  jest.mocked(checkUserExistence).mockResolvedValue({ exists: true, error: undefined });
  const r = await kur();
  await act(async () => { await sonuc.handleAppleSignIn(); });
  expect(useAuthStore.getState().isAuthenticated).toBe(true);
  expect(mockNavigateTo).not.toHaveBeenCalled();
  r.unmount();
});

test('yeni kullanıcı → kayıt akışı, sağlayıcı apple', async () => {
  const user = { uid: 'u2', email: 'b@privaterelay.appleid.com', displayName: null, photoURL: null };
  jest.mocked(signInWithApple).mockResolvedValue({ user } as any);
  jest.mocked(checkUserExistence).mockResolvedValue({ exists: false, error: undefined });
  const r = await kur();
  await act(async () => { await sonuc.handleAppleSignIn(); });
  expect(useAuthStore.getState().isAuthenticated).toBe(false);
  expect(useRegistrationStore.getState().socialProvider).toBe('apple');
  expect(mockNavigateTo).toHaveBeenCalledWith('Registration', { screen: 'RegName' });
  r.unmount();
});

test('Firebase reddederse (Services ID yok) içeri alınmaz, hata tutulur', async () => {
  jest.mocked(signInWithApple).mockResolvedValue({ error: { code: 'auth/operation-not-allowed' } } as any);
  const r = await kur();
  await act(async () => { await sonuc.handleAppleSignIn(); });
  expect(useAuthStore.getState().isAuthenticated).toBe(false);
  expect(sonuc.error).toBeDefined();
  r.unmount();
});
