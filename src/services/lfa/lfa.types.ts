export interface LFAClaimPayload {
  combo: number;
}

export interface LFASubmitPayload {
  combo: number;
}

export interface IUserLfaStats {
  periodType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';
  best: {
    combo: string;
    rank: string | null;
  } | null;
  last: {
    combo: string;
    rank: string | null;
    isBest: boolean;
  } | null;
}
