import { useEffect } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import {
  emitPnlUpdate,
  emitEquityUpdate,
} from '../services/market/pnl.registry';
import { equityFromWire } from '../services/market/equity.wire';
import {
  PnlUpdatePayload,
  WSMessageOut,
  EquityUpdatePayload,
} from '../providers/WebSocketProvider/types';

export const PnLFeedHandler = () => {
  const { subscribeMessages, sendMessage, isConnected } = useWebSocket();

  // Sunucu konusu `pcs` (wssOnline.ts allowlist). 1.3 `pnl` yolluyordu ve
  // sunucu onu tanımadığı için abonelik sessizce boşa gidiyordu.
  useEffect(() => {
    if (!isConnected) return;

    const subscribeMsg: WSMessageOut = {
      type: 'subscribe',
      payload: {
        topics: ['pcs'],
        positionIds: [],
      },
    };

    console.log('PnLFeedHandler: Subscribing...');
    sendMessage(subscribeMsg);

    return () => {
      console.log('PnLFeedHandler: Unsubscribing...');
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe',
        payload: {
          topics: ['pcs'],
        },
      };
      sendMessage(unsubscribeMsg);
    };
  }, [isConnected, sendMessage]);

  useEffect(() => {
    const unsubscribe = subscribeMessages(msg => {
      if (msg.type === 'pnlUpdate') {
        const payload = msg.payload;
        if (Array.isArray(payload)) {
          payload.forEach((item: PnlUpdatePayload) => {
            emitPnlUpdate(item.positionId, item.pnl);
          });
        } else if (payload && typeof payload === 'object') {
          const p = payload as PnlUpdatePayload;
          if (p.positionId && p.pnl !== undefined) {
            emitPnlUpdate(p.positionId, p.pnl);
          }
        }
      }

      if (msg.type === 'equityUpdate') {
        // Sunucu adları P1X (`equity.wire.ts`); okunamayan yük yayılmaz.
        const equity = equityFromWire(msg.payload as EquityUpdatePayload);
        if (equity) {
          emitEquityUpdate(equity);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [subscribeMessages]);

  return null;
};
