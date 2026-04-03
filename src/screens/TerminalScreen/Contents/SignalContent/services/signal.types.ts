export interface ISignalAsset {
  id: string;
  symbol: string; // e.g. 'BTC', 'ETH', 'USDT'
  percentage: number;
  signalId: string;
}

export interface ISignalAssetInput {
  symbol: string;
  percentage: number;
}

export interface ICurrentSignal {
  id: string;
  truePositionLabel: string; // e.g. 'Bull'
  currentMarket: string; // e.g. 'Mean Reverting'
  marketTrend: string; // e.g. 'NO TREND'
  trendValue: number;
  mediumTermProbability: string; // e.g. 'Positive & +ROC'
  mtpiValue: number;
  longTermProbability: string; // e.g. 'Positive & Normal'
  ltpiValue: number;
  description: string;
  createdAt: string;
  updatedAt: string;
  assets: ISignalAsset[];
}

export interface ISignalCardAsset {
  symbol: string;
  percentage: number;
}

export interface ISignalCard {
  id: string;
  status: 'OPEN' | 'CLOSED';
  entryAt: string;
  exitAt: string | null;
  officialEntryAt: string;
  officialExitAt: string | null;
  officialPnlPercent: number | null;
  playerPnlPercent: number | null;
  cycleId: string;
  assets: ISignalCardAsset[];
}

export interface CreateSignalRequest {
  truePositionLabel?: string;
  currentMarket: string;
  marketTrend: string;
  trendValue: number;
  mediumTermProbability: string;
  mtpiValue: number;
  longTermProbability: string;
  ltpiValue: number;
  description: string;
  assets: ISignalAssetInput[];
}

export interface UpdateSignalRequest {
  truePositionLabel?: string;
  currentMarket?: string;
  marketTrend?: string;
  trendValue?: number;
  mediumTermProbability?: string;
  mtpiValue?: number;
  longTermProbability?: string;
  ltpiValue?: number;
  description?: string;
  assets?: ISignalAssetInput[];
}

// --- Execute Signal types ---

export type ExecuteSignalAction =
  | 'SOLD_ALL'
  | 'APPLIED_FIRST_TIME'
  | 'SCALED_WITH_NEW_BALANCE'
  | 'ROTATED_TO_NEW_SIGNAL'
  | 'REOPENED_AFTER_MANUAL_CLOSE'
  | 'NOOP_ALREADY_APPLIED'
  | 'NOOP_FOLLOWING';

export interface ExecuteResult {
  positionId?: string;
  symbol?: string;
  side?: string;
  status?: string;
}

export interface ExecuteMeta {
  [key: string]: unknown;
}

export interface ExecuteSignalData {
  applied: boolean;
  action: ExecuteSignalAction;
  message?: string;
  signalStatus?: string;
  results?: ExecuteResult[];
  meta?: ExecuteMeta;
}

export interface CanExecuteResponse {
  canExecute: boolean;
  message?: string;
}

// --- Signal Progress types ---

export interface SignalProgress {
  currentStreak: number;
  longestStreak: number;
  totalExecutions: number;
  signalLevel: number;
  signalXp: number;
  paidTier: number;
  lastActiveDate: string | null;
}

// --- Signal Reactions types ---

export interface SignalReaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

// --- Signal Leaderboard types ---

export type SignalLeaderboardType = 'streak' | 'executions';

export interface SignalLeaderboardEntry {
  rank: number;
  userId: string;
  username: string | null;
  avatarUrl: string | null;
  value: number;
}

export interface SignalLeaderboardResponse {
  data: SignalLeaderboardEntry[];
  userRank: SignalLeaderboardEntry | null;
}

export interface SignalHistoryParams {
  cursor?: string;
  limit?: number;
  from?: string;
  to?: string;
  includeCurrent?: boolean;
}

export interface IPaginatedResponse<T> {
  data: T[];
  cursor?: string;
  limit: number;
}
