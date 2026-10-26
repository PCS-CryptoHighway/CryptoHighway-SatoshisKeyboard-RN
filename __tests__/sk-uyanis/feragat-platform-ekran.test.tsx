/**
 * Feragat katmanı platforma göre, EKRANDA (RN Blok 473 · onay 117 Y-2). Sunucu yokken
 * (offline yedek) ilk açılış katmanı iOS'ta Google Play'siz, Android'de D-2 cümlesiyle
 * çizilir — EN + TR. Emülatör karesinin yerine geçmez; çizilen metni ölçer.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Platform } from 'react-native';
import { YasalUyariKatmani } from '../../src/sk/uyanis/yasal/YasalUyariKatmani';
import { useYasal, yasal } from '../../src/sk/uyanis/yasal/yasal';

const mockDil = { language: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));

const D2 = {
  en: 'On Android, payment is charged to your Google Play account',
  tr: "Android'de ödeme Google Play hesabına tahsil edilir",
};

const ilkOS = Platform.OS;
afterEach(() => Object.defineProperty(Platform, 'OS', { get: () => ilkOS, configurable: true }));

const govdeCiz = async (os: 'ios' | 'android', dil: 'en' | 'tr'): Promise<string> => {
  mockDil.language = dil;
  Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
  yasal.sifirla();
  useYasal.setState({ acik: true, denetlendi: true });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(<YasalUyariKatmani kabulEdildi={() => {}} />);
  });
  const metin = r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(9).filter(c => typeof c === 'string').join(''))
    .join('\n');
  act(() => r.unmount());
  return metin;
};

describe.each(['en', 'tr'] as const)('feragat katmanı · %s', dil => {
  it('iOS: Google Play çizilmez', async () => {
    const m = await govdeCiz('ios', dil);
    expect(m).toContain(dil === 'tr' ? 'Ayarlar → Apple Hesabı → Abonelikler' : 'Settings → Apple Account → Subscriptions');
    expect(m).not.toContain('Google Play');
  });
  it('Android: D-2 cümlesi bir kez çizilir', async () => {
    const m = await govdeCiz('android', dil);
    expect(m.split(D2[dil]).length - 1).toBe(1);
  });
});
