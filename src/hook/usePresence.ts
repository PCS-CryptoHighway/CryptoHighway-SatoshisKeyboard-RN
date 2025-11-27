import { useEffect, useRef, useState } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import {
  OnlineCountPayload,
  WSMessageOut,
} from '../providers/WebSocketProvider/types';
import { createUILogger } from '../utils/logger';

export const usePresence = () => {
  const { isConnected, sendMessage, onlineCount } = useWebSocket();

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
  }, [isConnected, sendMessage]);
  return onlineCount;
};
