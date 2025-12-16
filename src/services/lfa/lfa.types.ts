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
    score: number;
    mr: number;
    rank: number;
  } | null;
  last: {
    score: number;
    mr: number;
    rank: number;
    isBest: boolean;
  } | null;
}
