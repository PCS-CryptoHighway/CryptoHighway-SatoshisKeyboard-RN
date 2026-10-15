/**
 * Realize All onay gövdesi, count = 1 (KARAR 114 b · Denetim `DENETIM-ROL-SOZU-4-2026-10-16` §B · §L L3; RN Blok 354).
 *
 * Kusur (299 c7faaaa8, ölçüldü): tek açık pozisyonda sheet "This will close all 1 open position …" ve
 * «… tüm 1 açık pozisyonu kapatır.» basıyordu. Kural: count = 1 → "all" / «tüm» yok (EN "your {{count}} open
 * position", TR «{{count}} açık pozisyonunu»); count ≥ 2 → EN "all {{count}} open positions", TR «{{count}} açık
 * pozisyonun tümünü» (düğme «Tümünü Kapat» ile aynı söz; «tüm {{count}} … pozisyonu» ve «tamamını» 0).
 * Test çizilmiş sheet'i okur (RealizeSheet `openCount === 1` dalı), anahtarı değil.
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
jest.mock('i18next', () => ({ get language() { return mockDil.language; }, t: (k: string) => k }));

const mockPozisyon: { n: number } = { n: 1 };
jest.mock('../../src/hook/useUnrealizedPnl', () => ({ useUnrealizedPnl: () => ({ unrealizedPnlUsd: 0 }) }));
jest.mock('../../src/hook/market/market.hook', () => ({
  useMarketFeed: () => ({ data: { pages: [{ data: Array.from({ length: mockPozisyon.n }, (_x, i) => ({ id: `p${i}` })) }] } }),
  useCloseAllPositions: () => ({ closeAll: jest.fn(), isClosing: false }),
}));

import RealizeSheet from '../../src/screens/TerminalScreen/Contents/CryptoContent/components/RealizeSheet';

type R = ReactTestRenderer.ReactTestRenderer;
const metinler = (r: R): string[] =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(9).filter(c => typeof c === 'string' || typeof c === 'number').join(''));

const govde = async (dil: 'en' | 'tr', n: number): Promise<string> => {
  mockDil.language = dil;
  mockPozisyon.n = n;
  let r: R | undefined;
  await act(async () => {
    r = ReactTestRenderer.create(<RealizeSheet visible onClose={() => {}} />);
  });
  const bulunan = metinler(r!).filter(s => /open position|açık pozisyon/.test(s));
  await act(async () => r!.unmount());
  expect(bulunan).toHaveLength(1);
  return bulunan[0];
};

// KARAR 114 b — bayt bayt (DERSLER.md · denetim §B.3 b · §L L3).
const EN_ONE = 'This will close your 1 open position at the current market price. Your realized profit or loss will be reflected in your wallet balance.';
const EN_OTHER = 'This will close all 3 open positions at current market prices. Your realized profit or loss will be reflected in your wallet balance.';
const TR_ONE = 'Bu işlem, 1 açık pozisyonunu güncel piyasa fiyatından kapatır. Sonuçlanmış kâr ya da zararın cüzdan bakiyene yansır.';
const TR_OTHER = 'Bu işlem, 3 açık pozisyonun tümünü güncel piyasa fiyatlarından kapatır. Sonuçlanmış kâr ya da zararın cüzdan bakiyene yansır.';

describe('Realize All onay gövdesi — count = 1 (KARAR 114 b)', () => {
  it('EN count = 1: "all 1" yok, "your 1 open position"', async () => {
    const s = await govde('en', 1);
    expect(s.match(/\ball 1\b/gi) ?? []).toHaveLength(0);
    expect(s).toBe(EN_ONE);
  });

  it('TR count = 1: «tüm 1» yok, «1 açık pozisyonunu»', async () => {
    const s = await govde('tr', 1);
    expect(s.match(/[Tt]üm 1\b/g) ?? []).toHaveLength(0);
    expect(s.match(/tüm/gi) ?? []).toHaveLength(0);
    expect(s).toBe(TR_ONE);
  });

  it('EN count ≥ 2 değişmez: "all 3 open positions"', async () => {
    expect(await govde('en', 3)).toBe(EN_OTHER);
  });

  it('TR count ≥ 2: «3 açık pozisyonun tümünü» (düğme «Tümünü Kapat» sözü; «tüm 3 … pozisyonu» · «tamamını» 0)', async () => {
    const s = await govde('tr', 3);
    expect(s.match(/[Tt]üm 3\b/g) ?? []).toHaveLength(0);
    expect(s.match(/tamamını/g) ?? []).toHaveLength(0);
    expect(s).toBe(TR_OTHER);
  });
});
