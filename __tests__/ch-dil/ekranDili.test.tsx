/**
 * CH Classic ekranları uygulamanın dilinde çizilir (RN-ch-dil, 2026-10-08).
 *
 * Tarayıcı (`chSabitDize.test.ts`) kodu okur; bu test çizilmiş ağacı okur:
 * EN'de Türkçe harf yok, TR'de taşınan Türkçe metin bayt bayt duruyor.
 * Ekranlar girişli hesapla açılır; Android test hesabı yok → kare "ölçülemedi".
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

const mockDil = { language: 'en' };
const mockCevir = (k: string, o?: Record<string, unknown>) => {
  const kok = (mockDil.language === 'tr'
    ? require('../../src/localization/locales/tr.json')
    : require('../../src/localization/locales/en.json')) as Record<string, unknown>;
  const v = k.split('.').reduce<unknown>((x, p) => (x as Record<string, unknown> | undefined)?.[p], kok);
  if (typeof v !== 'string') return k;
  return v.replace(/\{\{(\w+)\}\}/g, (_m, a: string) => String(o?.[a] ?? ''));
};
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { get language() { return mockDil.language; } },
    t: mockCevir,
  }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ goBack: jest.fn(), navigate: jest.fn() }) }));
jest.mock('../../src/components/BackHeader', () => 'BackHeader');
jest.mock('../../src/components/LFA/LFA', () => 'LFA');
jest.mock('../../src/hook/LFA/useAutoClaimOnLeave', () => ({ useAutoClaimOnLeave: () => undefined }));

import LFAMiniScreen from '../../src/screens/LFAMiniScreen';
import ProPlaceholderScreen from '../../src/screens/ProPlaceholderScreen';

const TR_HARF = /[ğüşıöçĞÜŞİÖÇ]/;

const metinler = (el: React.ReactElement): string[] => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(el);
  });
  const out: string[] = [];
  const gez = (n: ReactTestRenderer.ReactTestRendererJSON | string | null) => {
    if (n === null) return;
    if (typeof n === 'string') {
      out.push(n);
      return;
    }
    if (typeof n.props.title === 'string') out.push(n.props.title);
    (n.children ?? []).forEach(gez);
  };
  const j = r.toJSON();
  (Array.isArray(j) ? j : [j]).forEach(gez);
  act(() => r.unmount());
  return out;
};

describe('CH ekranları seçili dilde çizilir', () => {
  afterEach(() => {
    mockDil.language = 'en';
  });

  it('LFA Mini "Nasıl Oynanır?": EN Türkçe harf taşımaz, TR metin aynen', () => {
    mockDil.language = 'en';
    const en = metinler(<LFAMiniScreen />).join('\n');
    expect(en).toContain('LFA Mini');
    expect(en).toContain('How to Play');
    expect(en).not.toMatch(TR_HARF);

    mockDil.language = 'tr';
    const tr = metinler(<LFAMiniScreen />).join('\n');
    expect(tr).toContain('📖 LFA Mini — Nasıl Oynanır?');
    expect(tr).toContain('Tıkla, combo biriktir, ⚡ ile claim et ve sanal $ kazan.');
  });

  it('Pro yer tutucu: EN "Pro Mode · Coming Soon", TR "Pro Mod · Yakında"', () => {
    mockDil.language = 'en';
    expect(metinler(<ProPlaceholderScreen />)).toEqual(expect.arrayContaining(['Pro Mode', 'Coming Soon']));
    mockDil.language = 'tr';
    expect(metinler(<ProPlaceholderScreen />)).toEqual(expect.arrayContaining(['Pro Mod', 'Yakında']));
  });
});
