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
