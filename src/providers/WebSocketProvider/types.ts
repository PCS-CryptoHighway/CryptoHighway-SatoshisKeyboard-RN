import type { Konu, GelenTip } from './mesajSeti';
import type { GidenMesaj, IstemciDurumu } from './wsIstemcisi';
import type { SkCuzdanDurtusuPayload } from './cuzdanDurtusu';

export type Topic = Konu;

export interface SubscribePayload {
  topics: Topic[];
  positionIds?: string[];
}

export type WSMessageOut = GidenMesaj;

export interface OnlineCountPayload {
  count: number;
}

export interface PnlUpdatePayload {
  positionId: string;
  userId: string;
  pnl: string | number;
}

/** Server `activeMission.worker.ts` equity yükü — değerler P1X defteri (100 P1X = $1). */
export interface EquityUpdatePayload {
  userId: string;
  balanceP1x: string;
  reservedP1x: string;
  baseEnergy: string;
  pendingCraftP1x: string;
  projectedP1x: string;
}

export interface MarketPriceUpdatePayload {
  /** `{ BTC: 78500.5, ETH: 3200.1 }` — taban sembol, USD. */
  prices: Record<string, number>;
}

export interface WSMessageIn {
  type: GelenTip | (string & {});
  payload?:
    | OnlineCountPayload
    | PnlUpdatePayload
    | EquityUpdatePayload
    | SkCuzdanDurtusuPayload
    | any;
}

export type WSMessageListener = (msg: WSMessageIn) => void;

export interface WebSocketContextType {
  isConnected: boolean;
  /** `devredildi` = hesap başka cihazda açıldı; kendiliğinden bağlanılmaz. */
  durum: IstemciDurumu;
  sendMessage: (msg: WSMessageOut) => void;
  subscribeMessages: (listener: WSMessageListener) => () => void;
  onlineCount: number | null;
  reconnect: () => Promise<void>;
}
