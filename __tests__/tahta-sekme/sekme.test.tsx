/**
 * Leaderboard sekmeleri iOS aynası (KARAR 73; Blok 42, 2026-10-08).
 * Oyuncunun seçebildiği her tahta dolar: lfa · market · streak · mindleague (iOS
 * `LBModule`), ekran lfa ile açılır; sunucunun boş `wallet` stub'ına istek gitmez.
 * Satır biçimi iOS `LeaderBoardListView.skorMetni`: market yüzde · mindleague duruş
 * (taban 1) · lfa/streak kısa sayı + ZeroLaw (0 → NOT YET).
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

const mockDil = { dil: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.dil;
  },
  t: (k: string) => k,
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));
jest.mock('../../src/hooks/useAppNavigation', () => ({
  useAppNavigation: () => ({ goBack: jest.fn() }),
}));
jest.mock('../../src/components/BackHeader', () => () => null);
const mockIstek: Array<[string, string]> = [];
const mockSatir: { data: unknown[] } = { data: [] };
jest.mock('../../src/hook/leaderboard/leaderboard.hook', () => ({
  useLeaderboard: (title: string, period: string) => {
    mockIstek.push([title, period]);
    return {
      data: { pages: [{ data: mockSatir.data }] },
      isLoading: false,
      isFetchingNextPage: false,
      fetchNextPage: jest.fn(),
      hasNextPage: false,
      refetch: jest.fn(),
      isRefetching: false,
    };
  },
}));

import LeaderboardScreen from '../../src/screens/LeaderboardScreen';
import { GAME_OPTIONS } from '../../src/screens/LeaderboardScreen/FilterPickers';
import { skorMetni } from '../../src/screens/LeaderboardScreen/LeaderboardTable';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';

type R = ReactTestRenderer.ReactTestRenderer;
const metinler = (r: R): string[] =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(9).filter(c => typeof c === 'string' || typeof c === 'number').join(''));
let son: R | undefined;
const ciz = async (): Promise<R> => {
  await act(async () => {
    son = ReactTestRenderer.create(<LeaderboardScreen />);
  });
  return son!;
};
const bas = async (r: R, etiket: string) => {
  const t = r.root.findAll(n => (n.type as unknown) === 'Text' && n.props.children === etiket);
  let n = t[t.length - 1];
  while (n && typeof n.props.onPress !== 'function') n = n.parent!;
  await act(async () => n.props.onPress());
};

const IOS_SEKMELER = ['lfa', 'market', 'streak', 'mindleague'];
// iOS `LBModule.rawValue` (LeaderBoardFilterModel.swift) — kanonik tam ad, iki dilde [K].
const IOS_ADLAR = { lfa: 'Laser Focus Again', market: 'Crypto Market', streak: 'Streak', mindleague: 'Mind League' };

beforeEach(() => {
  mockDil.dil = 'en';
  mockIstek.length = 0;
  mockSatir.data = [];
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

describe('sekmeler', () => {
  it('seçenekler iOS LBModule sırasıyla aynı; wallet yok', () => {
    expect(GAME_OPTIONS).toEqual(IOS_SEKMELER);
  });
  it('ekran lfa ile açılır, ilk istek wallet değil', async () => {
    await ciz();
    expect(mockIstek[0]?.[0]).toBe('lfa');
    expect(mockIstek.map(([t]) => t)).not.toContain('wallet');
  });
  it('oyun menüsü dört sekmeyi basar; streak seçilince dönem menüsü açık kalır', async () => {
    const r = await ciz();
    await bas(r, 'leaderboard.game.lfa');
    const acik = metinler(r);
    for (const s of IOS_SEKMELER) expect(acik).toContain(`leaderboard.game.${s}`);
    expect(acik).not.toContain('leaderboard.game.wallet');
    await bas(r, 'leaderboard.game.streak');
    expect(mockIstek[mockIstek.length - 1]?.[0]).toBe('streak');
    await bas(r, 'leaderboard.range.allTime');
    for (const d of ['daily', 'weekly', 'monthly', 'allTime']) expect(metinler(r)).toContain(`leaderboard.range.${d}`);
  });
  it('i18n EN+TR her sekmenin adı iOS LBModule.rawValue ile birebir; kısaltma yok (KARAR 73 b′)', () => {
    for (const dil of [en, tr]) {
      const oyun = dil.leaderboard.game as Record<string, string>;
      expect(Object.keys(oyun).sort()).toEqual([...IOS_SEKMELER].sort());
      expect(oyun).toEqual(IOS_ADLAR);
    }
  });
  it('seçili tahta adı tek satır, 0.7 tabanına kadar küçülür (iOS ExpandablePicker)', async () => {
    const r = await ciz();
    const secili = r.root.findAll(
      n => (n.type as unknown) === 'Text' && n.props.children === 'leaderboard.game.lfa',
    )[0];
    expect(secili.props.numberOfLines).toBe(1);
    expect(secili.props.adjustsFontSizeToFit).toBe(true);
    expect(secili.props.minimumFontScale).toBe(0.7);
  });
});

describe('satır biçimi (iOS skorMetni)', () => {
  it('lfa · streak: kısa sayı, 0 → NOT YET (EN) · HENÜZ DEĞİL (TR)', () => {
    expect(skorMetni('1530', 'lfa')).toBe('1.5K');
    expect(skorMetni('42', 'streak')).toBe('42');
    expect(skorMetni('0', 'streak')).toBe('NOT YET');
    expect(skorMetni('0', 'lfa')).toBe('NOT YET');
    mockDil.dil = 'tr';
    expect(skorMetni('0', 'streak')).toBe('HENÜZ DEĞİL');
    expect(skorMetni('1530', 'lfa')).toBe('1,5\u00A0B');
  });
  it('mindleague: duruş sayısı taban 1, ZeroLaw değil', () => {
    expect(skorMetni('0', 'mindleague')).toBe('1');
    expect(skorMetni('7', 'mindleague')).toBe('7');
    expect(skorMetni('', 'mindleague')).toBe('1');
  });
  it('market: yüzde, 0 gerçek değer olarak kalır', () => {
    expect(skorMetni('12.5', 'market')).toBe('12.50%');
    expect(skorMetni('0', 'market')).toBe('0.00%');
  });
  it('satır ekranda biçimli basılır', async () => {
    mockSatir.data = [{ id: 'a', name: 'A', username: 'a', avatarUrl: null, score: '0' }];
    const r = await ciz();
    expect(metinler(r)).toContain('NOT YET');
  });
});
