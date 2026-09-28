// Yanıtlar `market.wire.ts` `fromWire` ile çevrilir: `side` DOĞRU yönü taşır
// (sunucunun donuk `side` kelimesi değil, `direction`).
export interface IPosition {
  id: string;
  symbol: string;
  side: Side;
  direction?: Side;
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
  /** Sunucunun kabul ettiği TP/SL aralığı (yalnız `/active-intel`). */
  tpSlBand?: ITpSlBand | null;
  signalLocked?: boolean;
}

export interface ITpSlBand {
  [key: string]: unknown;
  liquidationPrice?: string | null;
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
  /**
   * Sunucuya GÖNDERİLMEZ: kaldıracı sunucu takılı klavyeden türetir ve
   * gövde şeması `.strict()` (bkz. `market.wire.ts` `toCreateOrderBody`).
   */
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

/** `PUT /active-intel/:id` yanıtı (Server `activeMission.service.ts` `addOrder`). */
export interface ITpSlWriteResult {
  positionId: string;
  takeProfitPrice: string | null;
  stopLossPrice: string | null;
  band?: ITpSlBand | null;
  /** Fiyat ölçülemediyse sunucu alanı göndermez (bilinmiyor ≠ false). */
  willTriggerImmediately?: boolean;
}
