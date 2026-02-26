import { useEffect, useRef } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { WSMessageOut } from '../providers/WebSocketProvider/types';
import { createUILogger } from '../utils/logger';

export const usePresence = () => {
  const { isConnected, sendMessage, onlineCount } = useWebSocket();

  const loggerRef = useRef(createUILogger('Hook:Presence'));

  useEffect(() => {
    const logger = loggerRef.current;
    if (isConnected) {
      logger.info('Subscribing presence topic');
      const subscribeMsg: WSMessageOut = {
        type: 'subscribe',
        payload: { topics: ['presence'] },
      };
      sendMessage(subscribeMsg);

      return () => {
        logger.info('Unsubscribing presence topic');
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
