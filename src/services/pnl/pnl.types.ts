export interface PnLResponse {
  currentNetWorth: number;
  pnl24h: {
    value: number;
    percentage: number;
  };
  pnl7d: {
    value: number;
    percentage: number;
  };
}
