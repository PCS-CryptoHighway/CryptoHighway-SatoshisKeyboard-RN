/**
 * ABONELİK SAYFASI + KALDIRAÇ UYARISI — uygulamanın dili (RN-abonelik-dil, 2026-10-08).
 *
 * Sorun (RN-tr-bicim raporu, orkestra kenar notu a): CH 1.3 `SubscriptionBody`
 * süre adlarını ("aylık", "/ay") ve bütün sayfayı yalnız Türkçe yazıyordu;
 * EN oyuncu "AYLIK" okuyordu. Aynı rol (süre adı) `LeverageWarningBody`de:
 * "30 gün boyunca gösterme". Kural: oyuncu metni seçili dilden (KARAR 52 b).
 * Çizilmiş ağaçtan okunur; emülatör yok → kare "ölçülemedi".
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

const mockDil = { language: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { get language() { return mockDil.language; } },
    t: (k: string, o?: Record<string, string>) => {
      const kok = (mockDil.language === 'tr'
        ? require('../../src/localization/locales/tr.json')
        : require('../../src/localization/locales/en.json')) as Record<string, unknown>;
      const v = k.split('.').reduce<unknown>((x, p) => (x as Record<string, unknown> | undefined)?.[p], kok);
      if (typeof v !== 'string') return k;
      return v.replace(/\{\{(\w+)\}\}/g, (_m, a: string) => o?.[a] ?? '');
    },
  }),
}));
jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('@react-native-masked-view/masked-view', () => 'MaskedView');
jest.mock('../../src/providers/ThemeProvider/ThemeProvider', () => ({
  useTheme: () => ({ theme: { colors: { onBackground: '#fff', primary: '#0f0', text: { muted: '#999', muted2: '#888' } } } }),
}));

type Plan = { duration: string; googleProductId: string; storeProductId: string; name: string; price: string };
const mockDurum: { plans: Plan[]; activeSubscription: unknown } = { plans: [], activeSubscription: null };
jest.mock('../../src/hook/subscription/useSubscriptionController', () => ({
  useSubscriptionController: () => ({
    plans: mockDurum.plans,
    activeSubscription: mockDurum.activeSubscription,
    loading: false,
    isProcessing: false,
    isRestoring: false,
    purchase: jest.fn(),
    openSubscriptionManagement: jest.fn(),
  }),
}));

import { SubscriptionBody } from '../../src/components/Sheet/SubscriptionBody/SubscriptionBody';
import { LeverageWarningBody } from '../../src/components/Sheet/LeverageWarningBody';

const metinler = (el: React.ReactElement): string[] => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(el); });
  const out = r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(9).filter(c => typeof c === 'string' || typeof c === 'number').join(''));
  act(() => r.unmount());
  return out;
};
const TR_HARF = /[çğıöşüÇĞİÖŞÜ]/;
const plan = (duration: string): Plan => ({ duration, googleProductId: 'ch_premium', storeProductId: 'ch_premium', name: 'Premium', price: '$4.99' });

afterEach(() => {
  mockDil.language = 'en';
  mockDurum.plans = [];
  mockDurum.activeSubscription = null;
});

describe('SubscriptionBody — süre adı uygulamanın dilinden', () => {
  it.each([
    ['MONTHLY', 'en', 'MONTHLY', '/mo'],
    ['YEARLY', 'en', 'YEARLY', '/yr'],
    ['LIFETIME', 'en', 'LIFETIME', null],
    ['MONTHLY', 'tr', 'AYLIK', '/ay'],
    ['YEARLY', 'tr', 'YILLIK', '/yıl'],
    ['LIFETIME', 'tr', 'ÖMÜR BOYU', null],
  ])('%s · %s → %s', (sure, dil, rozet, donem) => {
    mockDil.language = dil;
    mockDurum.plans = [plan(sure)];
    const m = metinler(<SubscriptionBody id="s" />);
    expect(m).toContain(rozet);
    if (donem) expect(m).toContain(donem);
  });

  it('EN sayfada Türkçe tek satır yok (satın alma yüzü)', () => {
    mockDurum.plans = [plan('MONTHLY')];
    const m = metinler(<SubscriptionBody id="s" />);
    expect(m.filter(s => TR_HARF.test(s) || /\b(aylık|ay|yıl|Premium'a)\b/i.test(s))).toEqual([]);
    expect(m).toContain('Go Premium');
    expect(m).toContain('Cancel anytime');
  });

  it('EN sayfada Türkçe tek satır yok (etkin abonelik yüzü); tarih seçili dilde', () => {
    mockDurum.plans = [plan('MONTHLY')];
    mockDurum.activeSubscription = { expiresAt: '2026-11-08T12:00:00Z', isAutoRenewing: true, subscriptionPlan: { name: 'Premium' } };
    const m = metinler(<SubscriptionBody id="s" />);
    expect(m.filter(s => TR_HARF.test(s))).toEqual([]);
    expect(m.some(s => s.includes('Valid until') && s.includes('November'))).toBe(true);
    expect(m).toContain('ACTIVE');
  });

  it('TR etkin abonelik: tarih TR, yer tutucuya ek takılmaz (KARAR 61 b emsali)', () => {
    mockDil.language = 'tr';
    mockDurum.plans = [plan('YEARLY')];
    mockDurum.activeSubscription = { expiresAt: '2026-11-08T12:00:00Z', isAutoRenewing: false, subscriptionPlan: { name: 'Premium' } };
    const m = metinler(<SubscriptionBody id="s" />);
    expect(m.some(s => s.includes('Kasım') && s.includes('tarihine kadar geçerli'))).toBe(true);
    expect(m).toContain('AKTİF');
    expect(m).toContain('Aboneliği Yönet');
  });

  it('plan yokken: EN "No plan found"', () => {
    expect(metinler(<SubscriptionBody id="s" />)).toContain('No plan found');
  });
});

describe('LeverageWarningBody — aynı rol (süre adı "30 gün")', () => {
  it('EN: Türkçe satır yok, süre İngilizce', () => {
    const m = metinler(<LeverageWarningBody id="l" onConfirm={() => {}} />);
    expect(m.filter(s => TR_HARF.test(s) || /\bgün\b/.test(s))).toEqual([]);
    expect(m.some(s => /30 days/.test(s))).toBe(true);
  });
  it('TR: süre Türkçe', () => {
    mockDil.language = 'tr';
    const m = metinler(<LeverageWarningBody id="l" onConfirm={() => {}} />);
    expect(m).toContain('30 gün boyunca gösterme');
  });
});
