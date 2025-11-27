export enum LBPeriod {
  DAILY = 'Daily',
  WEEKLY = 'Weekly',
  MONTHLY = 'Monthly',
}

export enum LBModule {
  CRYPTO_MARKET = 'CryptoMarket',
  MINE_RIFT = 'MineRift',
  FIGHT_ARENA = 'FightArena',
  MERGE_FALL = 'Merge Fall',
  MARKET = 'Market',
  WALLET = 'Wallet',
}

export type LeaderBoardItem = {
  id: string;
  rank: number;
  username: string;
  avatarUrl: string;
  score: string;
};

export type LeaderBoardFilters = {
  period: LBPeriod;
  module: LBModule;
  sourceIsCrypto: boolean;
};
