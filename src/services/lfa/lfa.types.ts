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
    mr: string;
    rank: string;
  } | null;
  last: {
    score: string;
    mr: string;
    rank: string;
    isBest: boolean;
  } | null;
}
