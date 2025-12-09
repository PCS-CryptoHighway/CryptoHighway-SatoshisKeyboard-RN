import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { emitPnlUpdate } from '../services/market/pnl.registry';
import {
  PnlUpdatePayload,
  WSMessageOut,
} from '../providers/WebSocketProvider/types';

export const PnLFeedHandler = () => {
  const { subscribeMessages, sendMessage, isConnected } = useWebSocket();

  useFocusEffect(
    useCallback(() => {
      if (!isConnected) return;

      const subscribeMsg: WSMessageOut = {
        type: 'subscribe',
        payload: {
          topics: ['pnl'],
          positionIds: [],
        },
      };

      console.log('PnLFeedHandler: Screen Focused -> Subscribing...');
      sendMessage(subscribeMsg);

      return () => {
        console.log('PnLFeedHandler: Screen Blurred -> Unsubscribing...');
        const unsubscribeMsg: WSMessageOut = {
          type: 'unsubscribe',
          payload: {
            topics: ['pnl'],
          },
        };
        sendMessage(unsubscribeMsg);
      };
    }, [isConnected, sendMessage]),
  );

  useFocusEffect(
    useCallback(() => {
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
      });

      return () => {
        unsubscribe();
      };
    }, [subscribeMessages]),
  );

  return null;
};
