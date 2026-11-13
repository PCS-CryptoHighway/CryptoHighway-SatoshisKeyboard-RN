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

/**
 * Server `pnlUpdate` yükü (`terminal.gozcu.ts` `Sk1PnlPayload` · CH_13 worker). Alan adı `pcs` (P1X, 2 hane dize);
 * `asOf`/`rulesVersion` yalnız SK_1 gözcüsünde (add-only, KARAR 153 K2). Çivi: `__tests__/x165Sozlesme.test.ts`.
 */
export interface PnlUpdatePayload {
  positionId: string;
  userId: string;
  pcs: string;
  asOf?: string;
  rulesVersion?: string;
}

/** Server `equity.projected.ts` `EquityPayload` — değerler P1X defteri (100 P1X = $1). */
export interface EquityUpdatePayload {
  userId: string;
  balanceP1x: string;
  reservedP1x: string;
  baseEnergy: string;
  pendingCraftP1x: string;
  projectedP1x: string;
  /** Fiyatın anı (ISO) — yalnız SK_1 gözcü yayınında. */
  asOf?: string;
  /** Yalnız gözcü yayınında ('SK_1'); istemci buna göre SEÇMEZ, toplamaz (KARAR 153 Ek). */
  rulesVersion?: string;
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
  /** `true` = soket açık ve mesaj yazıldı (LFA vuruş kutusu düşeni kuyruğa alır, X114-D4-5). */
  sendMessage: (msg: WSMessageOut) => boolean;
  /** Bağlantı açıldı/kapandı (`acik` yalnız `onopen`da yazılır); abone olunca bugünkü durum hemen bildirilir. Çözücü döner. */
  baglantiDinle: (fn: (acik: boolean) => void) => () => void;
  subscribeMessages: (listener: WSMessageListener) => () => void;
  onlineCount: number | null;
  reconnect: () => Promise<void>;
}
