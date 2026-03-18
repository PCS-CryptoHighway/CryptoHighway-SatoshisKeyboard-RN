export type RewardCampaignType = 'NEW_USER_DAILY' | 'FIRST_N_USERS';

export type RewardTaskType =
  | 'APPLY_SIGNAL_ONCE'
  | 'LOGIN_ONCE'
  | 'CREATE_ORDER_AT_LEAST_N';

export type RewardPayload =
  | { type: 'USD' | 'PCS' | 'GOLD'; amount: string }
  | { type: 'ITEM'; itemId: string; quantity: number };

export type RewardDailyTask = {
  id?: string;
  campaignId?: string;
  dayIndex: number;
  taskType: RewardTaskType;
  taskParams: Record<string, unknown> | null;
  rewardUsd: number;
  rewards: RewardPayload[];
};

export type AdminRewardCampaign = {
  id: string;
  name: string;
  type: RewardCampaignType;
  isActive: boolean;
  durationDays: number;
  totalPotentialRewardUsd: number;
  maxParticipants: number | null;
  currentParticipants: number;
  description: string | null;
  rewards: RewardPayload[] | null;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
  dailyTasks?: RewardDailyTask[];
};

export type CreateRewardCampaignRequest = {
  name: string;
  type: RewardCampaignType;
  durationDays?: number;
  maxParticipants?: number;
  description?: string;
  rewards?: RewardPayload[];
  isActive?: boolean;
  tasks?: {
    dayIndex: number;
    taskType: RewardTaskType;
    taskParams?: Record<string, unknown>;
    rewardUsd?: number;
    rewards?: RewardPayload[];
  }[];
};

export type UpdateRewardCampaignRequest = {
  name?: string;
  isActive?: boolean;
  maxParticipants?: number;
  description?: string;
  rewards?: RewardPayload[];
};
