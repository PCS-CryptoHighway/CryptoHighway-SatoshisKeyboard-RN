/**
 * Admin ödül formu düzenleme modunda, admin listesinde artık olmayan eski bir tahtanın
 * (CH 1.3 minerift) tanımını kendi kimliğiyle gösterir — "Select leaderboard" yazıp
 * tanımı sahipsiz göstermez (Blok 42 ek).
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
jest.mock('../../src/providers/ThemeProvider/ThemeProvider', () => ({ useTheme: () => ({ theme: {} }) }));
jest.mock('../../src/components/Button', () => () => null);
const mockTanim = { tahta: 'minerift' };
jest.mock('../../src/services/admin/leaderboardManagement/leaderboardManagement.service', () => ({
  getRewardConfigs: async () => [
    { id: 'c1', leaderboardId: mockTanim.tahta, periodType: 'DAILY', isActive: true, tiers: [] },
  ],
  createRewardConfig: jest.fn(),
  updateRewardConfig: jest.fn(),
}));

import RewardConfigFormScreen from '../../src/screens/Admin/LeaderboardRewards/RewardConfigFormScreen';

type R = ReactTestRenderer.ReactTestRenderer;
const metinler = (r: R): string[] =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(9).filter(c => typeof c === 'string').join(''));

const ciz = async (): Promise<R> => {
  let r: R | undefined;
  await act(async () => {
    r = ReactTestRenderer.create(
      <RewardConfigFormScreen
        {...({ route: { params: { mode: 'edit', configId: 'c1' } }, navigation: { goBack: jest.fn() } } as any)}
      />,
    );
  });
  return r!;
};

describe('admin ödül formu · düzenleme', () => {
  it('listede olmayan eski tahta kimliğiyle görünür', async () => {
    mockTanim.tahta = 'minerift';
    const r = await ciz();
    expect(metinler(r)).toContain('minerift');
    expect(metinler(r)).not.toContain('Select leaderboard');
    act(() => r.unmount());
  });
  it('listedeki tahta etiketiyle görünür', async () => {
    mockTanim.tahta = 'lfa';
    const r = await ciz();
    expect(metinler(r)).toContain('Laser Focus Again'); // iOS LBModule.rawValue (KARAR 73 b′)
    act(() => r.unmount());
  });
});
