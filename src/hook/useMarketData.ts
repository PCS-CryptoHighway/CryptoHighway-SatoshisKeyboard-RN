import { useEffect, useState } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { PnlUpdatePayload } from '../providers/WebSocketProvider/types';
import { WSMessageOut } from '../providers/WebSocketProvider/types';

export const useMarketData = () => {
  const { sendMessage, lastMessage, isConnected } = useWebSocket();
  const [pnlUpdates, setPnlUpdates] = useState<PnlUpdatePayload | null>(null);

  useEffect(() => {
    if (!isConnected) return;

    const subscribeMsg: WSMessageOut = {
      type: 'subscribe',
      payload: {
        topics: ['pnl', 'positions'],
        positionIds: [],
      },
    };
    sendMessage(subscribeMsg);

    return () => {
      /* Not: Backend unsubscribe formatı subscribe ile aynı ise: */
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe', // API'ın desteklediği type
        payload: {
          topics: ['pnl', 'positions'],
        },
      };
      sendMessage(unsubscribeMsg);
    };
  }, [isConnected]);

  useEffect(() => {
    if (lastMessage?.type === 'pnlUpdate') {
      const payload = lastMessage.payload as PnlUpdatePayload;
      setPnlUpdates(payload);
    }
  }, [lastMessage]);

  return pnlUpdates;
};
