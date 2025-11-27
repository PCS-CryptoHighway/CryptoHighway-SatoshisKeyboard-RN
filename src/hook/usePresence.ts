import { useEffect, useRef, useState } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import {
  OnlineCountPayload,
  WSMessageOut,
} from '../providers/WebSocketProvider/types';
import { createUILogger } from '../utils/logger';

export const usePresence = () => {
  const { lastMessage, isConnected, sendMessage } = useWebSocket();
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const loggerRef = useRef(createUILogger('Hook:Presence'));

  useEffect(() => {
    if (isConnected) {
      loggerRef.current.info('Subscribing presence topic');
      const subscribeMsg: WSMessageOut = {
        type: 'subscribe',
        payload: { topics: ['presence'] },
      };
      sendMessage(subscribeMsg);

      return () => {
        loggerRef.current.info('Unsubscribing presence topic');
        const unsubscribeMsg: WSMessageOut = {
          type: 'unsubscribe',
          payload: { topics: ['presence'] },
        };
        sendMessage(unsubscribeMsg);
      };
    }
    if (!isConnected) {
      loggerRef.current.debug('Presence socket disconnected');
    }
  }, [isConnected, sendMessage]);

  useEffect(() => {
    if (lastMessage?.type === 'onlineCount') {
      const payload = lastMessage.payload as OnlineCountPayload;
      setOnlineCount(prev => {
        if (prev !== payload.count) {
          loggerRef.current.info('Online count updated', {
            from: prev,
            to: payload.count,
          });
          return payload.count;
        }
        return prev;
      });
    }
  }, [lastMessage]);

  return onlineCount;
};
