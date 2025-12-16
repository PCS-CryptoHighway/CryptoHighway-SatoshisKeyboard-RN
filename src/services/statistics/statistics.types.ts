type RankEntry = {
  periodStart: string;
  rank: number;
  score: string;
};

type PeriodicStat = {
  periodType: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  bestRanks: RankEntry[];
};

type AllTimeStat = {
  periodType: 'ALL_TIME';
  rank: number;
  score: string;
};

export interface IUserStats {
  daily: PeriodicStat;
  weekly: PeriodicStat;
  monthly: PeriodicStat;
  allTime: AllTimeStat;
}

export type Title =
  | 'market'
  | 'mergefall'
  | 'wallet'
  | 'fightarena'
  | 'minerift'
  | 'lfa';
