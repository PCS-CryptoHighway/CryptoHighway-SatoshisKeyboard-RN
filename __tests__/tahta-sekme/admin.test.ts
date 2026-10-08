/**
 * Admin ödül ekranları tahta kümesini tek kaynaktan alır (Blok 42 ek, 2026-10-08).
 * Oyuncu sekmeleri iOS `LBModule`; admin yalnız sunucunun ödül dağıtabildiği oyuncu
 * tahtalarını sunar (Server `fetchLeaderboardRankings` streak/mindleague için
 * `default: return []` — orada tanımlanan ödül kimseye ödenmez).
 */
import { OYUNCU_TAHTALARI, ODUL_TAHTALARI } from '../../src/services/leaderboard/tahtalar';
import { ODUL_TAHTA_SECENEKLERI } from '../../src/screens/Admin/LeaderboardRewards/tahtaSecenekleri';
import { GAME_OPTIONS } from '../../src/screens/LeaderboardScreen/FilterPickers';

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));

describe('tahta tek kaynağı', () => {
  it('oyuncu seçicisi tek kaynağı kullanır', () => {
    expect(GAME_OPTIONS).toBe(OYUNCU_TAHTALARI);
  });
  it('admin seçenekleri = ödül tahtaları, sırayla; her biri oyuncu tahtası', () => {
    expect(ODUL_TAHTA_SECENEKLERI.map(o => o.id)).toEqual([...ODUL_TAHTALARI]);
    for (const id of ODUL_TAHTALARI) expect(OYUNCU_TAHTALARI).toContain(id);
    // Başlık = iOS `LBModule.rawValue`; aynı ad her yerde (KARAR 73 b′, nöbet K11).
    const IOS_ADLAR: Record<string, string> = { lfa: 'Laser Focus Again', market: 'Crypto Market', streak: 'Streak', mindleague: 'Mind League' };
    for (const o of ODUL_TAHTA_SECENEKLERI) {
      expect(o.title).toBe(IOS_ADLAR[o.id]);
      expect(o.subtitle.trim()).not.toBe('');
    }
  });
  it('wallet ve CH 1.3 oyunları admin listesinde yok', () => {
    const ids: string[] = ODUL_TAHTA_SECENEKLERI.map(o => o.id);
    for (const olu of ['wallet', 'minerift', 'fightarena', 'mergefall', 'dailychallenge', 'achievements'])
      expect(ids).not.toContain(olu);
  });
});
