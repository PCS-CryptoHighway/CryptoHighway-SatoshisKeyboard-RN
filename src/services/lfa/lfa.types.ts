export interface LFAClaimPayload {
  combo: number;
}

export interface LFASubmitPayload {
  score: number;
  mr: number;
}

export interface IUserLfaStats {
  periodType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';
  best: {
    score: string;
    rank: string | null;
  } | null;
  last: {
    score: string;
    rank: string | null;
    isBest: boolean;
  } | null;
}

export interface BadgeStatusResponse {
  setComplete: boolean;
  setItems: Array<{ itemCode: string; equipped: boolean }>;
  activeBadge: {
    setId: string;
    itemCode: string;
    displayName: string;
    description: string;
    passives: { usdMultiplier: number };
  } | null;
}
