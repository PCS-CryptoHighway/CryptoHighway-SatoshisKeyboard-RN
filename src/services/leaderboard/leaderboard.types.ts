export type LeaderboardTitle =
  | 'market'
  | 'mergefall'
  | 'wallet'
  | 'fightarena'
  | 'minerift'
  | 'lfa';

export type LeaderboardPeriod = 'DAILY' | 'WEEKLY' | 'MOUNTHLY' | 'ALL_TIME';

export interface LeaderboardEntry {
  id: string;
  username: string;
  avatarUrl: string | null;
  score: string;
}

export interface LFALeaderboardEntry extends LeaderboardEntry {
  mr: string;
}
