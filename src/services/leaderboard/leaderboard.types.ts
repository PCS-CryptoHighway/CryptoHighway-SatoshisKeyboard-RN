export type LeaderboardTitle =
  | 'market'
  | 'mergefall'
  | 'wallet'
  | 'fightarena'
  | 'minerift'
  | 'lfa';

export type LeaderboardPeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';

export interface LeaderboardEntry {
  id: string;
  name: string | null;
  username: string;
  avatarUrl: string | null;
  score: string; // LFA için bu combo değeri
}

// LFA için score = combo, mr artık kullanılmıyor
export interface LFALeaderboardEntry extends LeaderboardEntry {
  // score zaten combo değerini tutuyor, ek field gerekmiyor
}
