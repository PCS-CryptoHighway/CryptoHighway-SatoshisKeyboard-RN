export type LeaderboardPeriodType = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';
export type RewardType = 'USD' | 'PCS' | 'ITEM' | 'GOLD';

export type RewardItem = {
  type: RewardType;
  amount: number;
  itemCode?: string;
};

export type RewardTier = {
  id?: string;
  minRank: number;
  maxRank: number;
  rewards: RewardItem[];
};

export type AdminRewardConfig = {
  id: string;
  leaderboardId: string;
  periodType: LeaderboardPeriodType;
  isActive: boolean;
  tiers: RewardTier[];
  createdAt: string;
  updatedAt: string;
};

export type CreateRewardConfigRequest = {
  leaderboardId: string;
  periodType: LeaderboardPeriodType;
  isActive?: boolean;
  tiers: {
    minRank: number;
    maxRank: number;
    rewards: RewardItem[];
  }[];
};

export type UpdateRewardConfigRequest = {
  isActive?: boolean;
  tiers?: {
    minRank: number;
    maxRank: number;
    rewards: RewardItem[];
  }[];
};

export type ManualDistributionRequest = {
  leaderboardId: string;
  periodType: LeaderboardPeriodType;
  offsetDays?: number;
};

export type AdminRewardDistribution = {
  id: string;
  leaderboardId: string;
  periodType: LeaderboardPeriodType;
  periodStart: string;
  status: string;
  meta: Record<string, unknown> | null;
  processedAt: string;
  createdAt: string;
};
