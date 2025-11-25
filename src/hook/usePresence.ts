import { useEffect, useState } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import {
  OnlineCountPayload,
  WSMessageOut,
} from '../providers/WebSocketProvider/types';

export const usePresence = () => {
  const { lastMessage, isConnected, sendMessage } = useWebSocket();
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  useEffect(() => {
    if (isConnected) {
      const subscribeMsg: WSMessageOut = {
        type: 'subscribe',
        payload: {
          topics: ['presence'],
        },
      };

      sendMessage(subscribeMsg);
      return () => {
        const unsubscribeMsg: WSMessageOut = {
          type: 'unsubscribe',
          payload: {
            topics: ['presence'],
          },
        };
        sendMessage(unsubscribeMsg);
      };
    }
  }, [isConnected, sendMessage]);

  useEffect(() => {
    if (lastMessage?.type === 'onlineCount') {
      const payload = lastMessage.payload as OnlineCountPayload;
      setOnlineCount(payload.count);
    }
  }, [lastMessage]);

  return onlineCount;
};
