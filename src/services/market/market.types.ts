export interface IPosition {
  id: string;
  symbol: string;
  side: Side;
  leverage: number;
  entryPrice: string;
  sizeUsd: string;
  marginUsd: string;
  liquidationPrice: string;
  pnlUsd: string;
  stopLossPrice: string | null;
  takeProfitPrice: string | null;
  openedAt: string;
  fee?: string;
  actioned?: boolean;
}

type Side = 'LONG' | 'SHORT';

export interface IOrder extends IPosition {
  price: string | null;
}

export interface ITrades extends IPosition {
  closedAt: string;
  closePrice: string;
  closeReason: CloseReason;
}

type CloseReason = 'LIQUIDATION' | 'STOP_LOSS' | 'TAKE_PROFIT' | 'MANUAL';

export interface IOrderCreate {
  symbol: string;
  side: Side;
  type: 'MARKET' | 'LIMIT';
  mode: 'MARKET';
  marginUsd: string;
  leverage: number;
  price?: string;
}

export interface IOrderUpdate {
  stopLossPrice?: string | null;
  takeProfitPrice?: string | null;
}

export interface IPositionUpdate extends IOrderUpdate {}

export interface IAddOrderToPosition {
  takeProfitPrice?: string | null;
  stopLossPrice?: string | null;
}
