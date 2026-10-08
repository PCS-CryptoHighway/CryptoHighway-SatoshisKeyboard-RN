/**
 * Ayarlar › Feedback (Blok 79) — iOS `Settings.swift` (4f7550db) aynası.
 *   · "Sound Effects" · "Haptic Feedback" düğmeleri `sfxEnabled` / `hapticEnabled`
 *     (CİHAZ kapsamı, yoksa AÇIK) okur ve yazar.
 *   · Açılış teyidi: ses → `playEnhanced(.success, haptic: .light)`,
 *     haptik → `haptic(.successPop)`; kapatmak sessizdir.
 *   · Metin EN+TR iOS birebir.
 * Rol: kabuk `his()` varsayılanı `.light` (iOS `hapticFeedback()`); Classic'in
 * titreşim deseni de `hapticEnabled`e uyar (`fx.titresim`).
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Vibration } from 'react-native';

const mockDil: { kod: 'en' | 'tr' } = { kod: 'en' };
jest.mock('react-i18next', () => {
  const kaynak = {
    en: jest.requireActual('../../src/localization/locales/en.json'),
    tr: jest.requireActual('../../src/localization/locales/tr.json'),
  };
  return {
    useTranslation: (_ns?: unknown, o?: { keyPrefix?: string }) => ({
      t: (k: string) => {
        const yol = (o?.keyPrefix ? `${o.keyPrefix}.${k}` : k).split('.');
        let cur: unknown = kaynak[mockDil.kod];
        for (const p of yol) cur = (cur as Record<string, unknown> | undefined)?.[p];
        return typeof cur === 'string' ? cur : k;
      },
    }),
  };
});

import FeedbackSection from '../../src/screens/Profiles/SettingsScreen/components/FeedbackSection';
import { useGeriBildirimAyari } from '../../src/sk/fx/ayar';
import { fx, eylemGunlugu } from '../../src/sk/fx/fx';
import { his } from '../../src/sk/kabuk/his';

const tetik = ReactNativeHapticFeedback.trigger as jest.Mock;
const turler = () => tetik.mock.calls.map(c => c[0]);

type R = ReactTestRenderer.ReactTestRenderer;
const metin = (r: R): string =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(9).filter(c => typeof c === 'string').join(''))
    .join(' | ');
const dugme = (r: R, id: string) => r.root.find(n => n.props.testID === id && typeof n.props.onValueChange === 'function');

let son: R | undefined;
const ciz = async (): Promise<R> => {
  await act(async () => {
    son = ReactTestRenderer.create(<FeedbackSection />);
  });
  return son!;
};

beforeEach(async () => {
  tetik.mockClear();
  eylemGunlugu.length = 0;
  mockDil.kod = 'en';
  await AsyncStorage.clear();
  useGeriBildirimAyari.setState({ ses: true, his: true, yuklendi: true });
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

test('EN metinler iOS birebir: Feedback · Sound Effects · Haptic Feedback', async () => {
  const r = await ciz();
  expect(metin(r)).toBe('Feedback | Sound Effects | Haptic Feedback');
});

test('TR metinler iOS birebir: Geri Bildirim · Ses Efektleri · Titreşim', async () => {
  mockDil.kod = 'tr';
  const r = await ciz();
  expect(metin(r)).toBe('Geri Bildirim | Ses Efektleri | Titreşim');
});

test('varsayılan: yazılmamış anahtar → iki düğme AÇIK (iOS `?? true`)', async () => {
  useGeriBildirimAyari.setState({ ses: true, his: true, yuklendi: false });
  const r = await ciz();
  expect(useGeriBildirimAyari.getState().yuklendi).toBe(true);
  expect(dugme(r, 'settings-feedback-sfx').props.value).toBe(true);
  expect(dugme(r, 'settings-feedback-haptic').props.value).toBe(true);
});

test('kayıtlı "false" okunur: ekran açılınca düğme KAPALI çizilir', async () => {
  await AsyncStorage.setItem('hapticEnabled', 'false');
  useGeriBildirimAyari.setState({ ses: true, his: true, yuklendi: false });
  const r = await ciz();
  expect(dugme(r, 'settings-feedback-haptic').props.value).toBe(false);
  expect(dugme(r, 'settings-feedback-sfx').props.value).toBe(true);
});

test('Sound Effects kapat → `sfxEnabled`=false yazılır, ses ve haptik teyidi YOK', async () => {
  const r = await ciz();
  await act(async () => dugme(r, 'settings-feedback-sfx').props.onValueChange(false));
  expect(useGeriBildirimAyari.getState().ses).toBe(false);
  expect(await AsyncStorage.getItem('sfxEnabled')).toBe('false');
  expect(eylemGunlugu).toEqual([]);
  expect(tetik).not.toHaveBeenCalled();
  expect(dugme(r, 'settings-feedback-sfx').props.value).toBe(false);
});

test('Sound Effects aç → teyit iOS `playEnhanced(.success, haptic: .light)`', async () => {
  useGeriBildirimAyari.setState({ ses: false });
  const r = await ciz();
  await act(async () => dugme(r, 'settings-feedback-sfx').props.onValueChange(true));
  expect(await AsyncStorage.getItem('sfxEnabled')).toBe('true');
  expect(eylemGunlugu).toEqual([{ aile: 'sistem', ses: 'success' }]);
  expect(turler()).toEqual(['impactLight']);
});

test('Haptic Feedback kapat → `hapticEnabled`=false, sonra hiçbir haptik tetiklenmez', async () => {
  const r = await ciz();
  await act(async () => dugme(r, 'settings-feedback-haptic').props.onValueChange(false));
  expect(await AsyncStorage.getItem('hapticEnabled')).toBe('false');
  his();
  fx.his('heavy');
  expect(tetik).not.toHaveBeenCalled();
});

test('Haptic Feedback aç → teyit iOS `haptic(.successPop)`', async () => {
  useGeriBildirimAyari.setState({ his: false });
  const r = await ciz();
  await act(async () => dugme(r, 'settings-feedback-haptic').props.onValueChange(true));
  expect(await AsyncStorage.getItem('hapticEnabled')).toBe('true');
  expect(turler()).toEqual(['notificationSuccess']);
  expect(eylemGunlugu).toEqual([]);
});

test('ikisi bağımsız: haptik kapalıyken ses açmak sesi çalar, haptiği değil', async () => {
  useGeriBildirimAyari.setState({ ses: false, his: false });
  const r = await ciz();
  await act(async () => dugme(r, 'settings-feedback-sfx').props.onValueChange(true));
  expect(eylemGunlugu).toEqual([{ aile: 'sistem', ses: 'success' }]);
  expect(tetik).not.toHaveBeenCalled();
});

test('rol: kabuk `his()` argümansız = impactLight (iOS `hapticFeedback()` varsayılanı .light)', () => {
  his();
  expect(turler()).toEqual(['impactLight']);
});

test('Classic titreşim deseni `hapticEnabled`e uyar (fx.titresim)', () => {
  const titret = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
  fx.titresim([0, 10, 8, 18]);
  expect(titret).toHaveBeenCalledWith([0, 10, 8, 18]);
  titret.mockClear();
  useGeriBildirimAyari.setState({ his: false });
  fx.titresim([0, 25, 12, 35]);
  expect(titret).not.toHaveBeenCalled();
  titret.mockRestore();
});
