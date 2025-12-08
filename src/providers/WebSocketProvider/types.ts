export type Topic = 'presence' | 'pnl' | 'positions';

export interface SubscribePayload {
  topics: Topic[];
  positionIds?: string[];
}

export interface WSMessageOut {
  type: 'subscribe' | 'unsubscribe';
  payload: SubscribePayload;
}

export interface OnlineCountPayload {
  count: number;
}

export interface PnlUpdatePayload {
  positionId: string;
  userId: string;
  pnl: string | number;
}

export interface WSMessageIn {
  type:
    | 'onlineCount'
    | 'pnlUpdate'
    | 'subscribed'
    | 'positionsReady'
    | 'positionsDirty'
    | 'error';
  payload?: OnlineCountPayload | PnlUpdatePayload | any;
}

export type WSMessageListener = (msg: WSMessageIn) => void;

export interface WebSocketContextType {
  isConnected: boolean;
  sendMessage: (msg: WSMessageOut) => void;
  subscribeMessages: (listener: WSMessageListener) => () => void;
  onlineCount: number | null;
}
