import { LeaderboardTitle } from '../../../services/leaderboard/leaderboard.types';
import { ODUL_TAHTALARI } from '../../../services/leaderboard/tahtalar';

// Admin yüzeyi (yalnız EN): tahta etiketleri — başlık iOS `LBModule.rawValue` ile birebir (KARAR 73 b′, nöbet K11). Küme `services/leaderboard/tahtalar.ts`ten gelir;
// `Record` her oyuncu tahtasına etiket zorunlu kılar.
const ADMIN_ETIKET: Record<LeaderboardTitle, { title: string; subtitle: string }> = {
  lfa: { title: 'Laser Focus Again', subtitle: 'Laser Focus Again leaderboard.' },
  market: { title: 'Crypto Market', subtitle: 'Trading PnL leaderboard.' },
  streak: { title: 'Streak', subtitle: 'Daily Streak leaderboard.' },
  mindleague: { title: 'Mind League', subtitle: 'Mind League leaderboard.' },
};

export const ODUL_TAHTA_SECENEKLERI = ODUL_TAHTALARI.map(id => ({ id, ...ADMIN_ETIKET[id] }));
