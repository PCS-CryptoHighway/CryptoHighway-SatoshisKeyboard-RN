/**
 * X213-r · DERSLER KARAR 157 (Onay 281) — başlıktaki toplam hücresi «EQUITY».
 *
 *  Orta hücrenin sayısı Server `projectedP1x`tir (bakiye + Σ teminat + Σ PnL) — öngörülen varlık, gerçekleşmemiş
 *  PnL değil. Sayı ve dört ekran AYNEN kalır (kural 7); değişen yalnız etiket ve rengin rolü:
 *   E1 etiket i18n `header.equity` — EN «EQUITY» · TR «EQUITY» (KARAR 57, komşu GOLD · USD gibi İngilizce terim)
 *   E2 değer `projectedUsd` aynen (`p1xKisa`), pozisyon yoksa «-» aynen; yaş satırı aynen
 *   E3 renk nötr, USD hücresiyle AYNI; PnL işareti (+ / − / 0) rengi DEĞİŞTİRMEZ
 *   E4 «uPNL» etiketi başlıklarda yok; Terminal `UPnlBar` «uPNL» = `unrealizedPnlUsd` (yön rengiyle) değişmez
 */
import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import * as fs from 'fs';
import * as path from 'path';
import en from '../../../localization/locales/en.json';
import tr from '../../../localization/locales/tr.json';
import { p1xIsaretli, p1xKisa, seciliParaDili } from '../../../sk/para/sanalDolar';

let mockDil: 'en' | 'tr' = 'en';
const mockKatalog = { en, tr } as Record<string, unknown>;
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (k: string, o?: Record<string, unknown>) => {
      const v = k.split('.').reduce<unknown>((n, p) => (n as Record<string, unknown> | undefined)?.[p], mockKatalog[mockDil]);
      return typeof v === 'string' ? v.replace(/\{\{(\w+)\}\}/g, (_, a) => String(o?.[a] ?? '')) : k;
    },
    i18n: { language: mockDil },
  }),
}));

let mockUst = {
  unrealizedPnlUsd: '12.34',
  projectedUsd: '351234',
  balanceUsd: '250000',
  hasPositions: true,
  yas: null as { bayat: boolean; sn: number } | null,
};
jest.mock('../../../hook/useUnrealizedPnl', () => ({ useUnrealizedPnl: () => mockUst }));
jest.mock('../../../hook/profile/profile.hook', () => ({
  useWallet: () => ({ data: { balanceP1x: '250000' }, isLoading: false }),
  useProfile: () => ({ data: null }),
}));
jest.mock('../../../hook/inventory/inventory.hook', () => ({
  useUserItem: () => ({ data: { quantity: 7 }, isLoading: false }),
}));
jest.mock('../../../hook/usePresence', () => ({ usePresence: () => 3 }));
jest.mock('../../../hook/signal.hook', () => ({ useCurrentSignal: () => ({ data: null }) }));
jest.mock('../../../screens/TerminalScreen/Contents/SignalContent/hooks/signal.hook', () => ({
  useCurrentSignal: () => ({ data: null }),
}));
jest.mock('../../../hooks/useAppNavigation', () => ({ useAppNavigation: () => ({ navigateTo: jest.fn() }) }));
jest.mock('../../../hook/market/market.hook', () => ({
  useMarketFeed: () => ({ data: { pages: [{ data: [{ id: 'p1' }] }] } }),
}));
jest.mock('../../../providers/ThemeProvider/ThemeProvider', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        onBackground: '#ONBG',
        primary: '#PRIMARY',
        error: '#ERROR',
        secondary: '#SECOND',
        surface: '#111',
        background: '#000',
        text: { muted2: '#777', primary: '#fff' },
      },
    },
  }),
}));

// eslint-disable-next-line import/first
import CurrencyCard from '../CurrencyCard';
// eslint-disable-next-line import/first
import SubHeader from '..';
// eslint-disable-next-line import/first
import ActivityHeader from '../../../screens/ActivityScreen/components/ActivityHeader';
// eslint-disable-next-line import/first
import UPnlBar from '../../../screens/TerminalScreen/Contents/CryptoContent/components/UPnlBar';

type Hucre = { currency: string; number: string; numberColor?: string; yasSatiri?: string | null };
// `CurrencyCard` `React.memo`dur: örnek ağacında iç fonksiyon olarak görünür → türün kendisiyle aranır.
const KART_TURU = (CurrencyCard as unknown as { type: React.ComponentType<Hucre> }).type;
const hucreler = (r: ReactTestRenderer.ReactTestRenderer): Hucre[] =>
  r.root.findAllByType(KART_TURU).map(c => c.props as Hucre);

const BASLIKLAR: Array<[string, () => React.ReactElement]> = [
  ['ActivityHeader (GlobalHeader: Terminal · Profile)', () => <ActivityHeader />],
  ['SubHeader (Market · CryptoHighway · AccountInfo · Notifications)', () => <SubHeader />],
];

const ciz = (el: () => React.ReactElement) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(el());
  });
  return r;
};

beforeEach(() => {
  mockDil = 'en';
  mockUst = { unrealizedPnlUsd: '12.34', projectedUsd: '351234', balanceUsd: '250000', hasPositions: true, yas: null };
});

describe('E1 · katalog (Onay 281)', () => {
  it('`header.equity` EN «EQUITY» · TR «EQUITY»', () => {
    expect((en as any).header.equity).toBe('EQUITY');
    expect((tr as any).header.equity).toBe('EQUITY');
  });
});

describe.each(BASLIKLAR)('%s', (_ad, el) => {
  it.each(['en', 'tr'] as const)('E1+E2 · %s: GOLD · EQUITY · USD; orta hücre `projectedUsd` aynen', dil => {
    mockDil = dil;
    const r = ciz(el);
    const h = hucreler(r);
    expect(h.map(c => c.currency)).toEqual(['GOLD', 'EQUITY', 'USD']);
    expect(h[1].number).toBe(p1xKisa('351234', seciliParaDili()));
    act(() => r.unmount());
  });

  it('E2 · pozisyon yoksa «-» aynen; yaş satırı aynen geçer', () => {
    mockUst = { ...mockUst, hasPositions: false };
    let r = ciz(el);
    expect(hucreler(r)[1].number).toBe('-');
    act(() => r.unmount());
    mockUst = { ...mockUst, hasPositions: true, yas: { bayat: true, sn: 7 } };
    r = ciz(el);
    expect(hucreler(r)[1].yasSatiri).toBe('last seen · 7 s');
    act(() => r.unmount());
  });

  it('E3 · renk nötr = USD hücresinin rengi; PnL işareti (+ / − / 0 / pozisyonsuz) rengi değiştirmez', () => {
    const renkler = new Set<string | undefined>();
    for (const [pnl, var_] of [['12.34', true], ['-8.00', true], ['0', true], ['12.34', false]] as const) {
      mockUst = { ...mockUst, unrealizedPnlUsd: pnl, hasPositions: var_ };
      const r = ciz(el);
      const h = hucreler(r);
      expect(h[1].numberColor).toBe(h[2].numberColor);
      renkler.add(h[1].numberColor);
      act(() => r.unmount());
    }
    expect(renkler.size).toBe(1);
  });

  it('E4 · başlıkta «uPNL» etiketi yok', () => {
    const r = ciz(el);
    expect(hucreler(r).map(c => c.currency)).not.toContain('uPNL');
    expect(r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''))).not.toContain('uPNL');
    act(() => r.unmount());
  });
});

describe('E4 · Terminal `UPnlBar` değişmez', () => {
  it('«uPNL» = gerçekleşmemiş PnL (`unrealizedPnlUsd`), öngörülen varlık değil; yön rengi kalır', () => {
    const r = ciz(() => <UPnlBar onPress={() => {}} />);
    const metin = r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
    expect(metin[0]).toBe('uPNL');
    expect(metin[1]).toBe(p1xIsaretli(12.34, seciliParaDili()));
    expect(metin.join(' ')).not.toContain(p1xKisa('351234', seciliParaDili()));
    const kar = [r.root.findAllByType(Text)[1].props.style].flat(Infinity).find((s: any) => s && s.color)?.color;
    act(() => r.unmount());
    mockUst = { ...mockUst, unrealizedPnlUsd: '-8.00' };
    const r2 = ciz(() => <UPnlBar onPress={() => {}} />);
    const zarar = [r2.root.findAllByType(Text)[1].props.style].flat(Infinity).find((s: any) => s && s.color)?.color;
    expect(kar).toBeDefined();
    expect(zarar).not.toBe(kar);
    act(() => r2.unmount());
  });

  it('tarama: kodda sabit «uPNL» yalnız `UPnlBar`da kalır; başlık bileşenleri PnL işaretinden renk hesaplamaz', () => {
    const SRC = path.resolve(__dirname, '../../..');
    for (const f of ['components/SubHeader/index.tsx', 'screens/ActivityScreen/components/ActivityHeader/index.tsx']) {
      const s = fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
      expect([f, /currency="uPNL"/.test(s), /unrealizedPnlUsd/.test(s), /currency=\{t\('header\.equity'\)\}/.test(s)]).toEqual([
        f,
        false,
        false,
        true,
      ]);
    }
  });
});
