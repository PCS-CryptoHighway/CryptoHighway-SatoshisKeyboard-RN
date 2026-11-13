export type TradeType = 'POSITION' | 'ORDER' | 'TRADE';

export type Side = 'LONG' | 'SHORT';

export interface IBaseTradeCardProps {
  symbol: string;
  leverage: number;
  side: Side;
  size: string;
  netValue: string;
}

export interface IPositionTradeCardProps extends IBaseTradeCardProps {
  positionId: string;
  entryPrice: string;
  liqudationPrice: string;
  pnlSnapshot: string;
  /** X165: satırın kural sürümü; SK_1 PnL'i Server'ındır (455). */
  rulesVersion?: string;
  /** X165 · KARAR 153 K1: SK_1 PnL'inin fiyat anı (ISO). */
  pnlAsOf?: string;
  source: 'SIGNAL' | 'MANUAL';
  tpPrice?: string;
  slPrice?: string;
}

export interface IOrderTradeCardProps extends IBaseTradeCardProps {
  orderId: string;
  limit: string;
  estimatedLiqPrice: string;
  tpPrice?: string;
  slPrice?: string;
}

export interface ITradeCardProps extends IBaseTradeCardProps {
  entryPrice: string;
  closePrice: string;
  closedAt: string;
  closeReason: string;
  realizedPnl: string;
}

export type TradeCardComponentProps =
  | ({ variant: 'POSITION' } & IPositionTradeCardProps)
  | ({ variant: 'ORDER' } & IOrderTradeCardProps)
  | ({ variant: 'TRADE' } & ITradeCardProps);
