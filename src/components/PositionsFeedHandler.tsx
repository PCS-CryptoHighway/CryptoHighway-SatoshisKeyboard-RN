// PositionsFeedHandler.tsx
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { WSMessageOut } from '../providers/WebSocketProvider/types';

type PositionsDirtyPayload = {
  reason?: 'CREATED' | 'CLOSED' | string;
};

export const PositionsFeedHandler = () => {
  const { subscribeMessages, sendMessage, isConnected } = useWebSocket();
  const queryClient = useQueryClient();

  // Sunucu konusu `activeMissions` (wssOnline.ts allowlist). 1.3 `positions`
  // yolluyordu; sunucu tanımıyordu, `positionsDirty` yalnız bağlanışta
  // varsayılan abonelik sayesinde geliyordu.
  useEffect(() => {
    if (!isConnected) return;

    const subscribeMsg: WSMessageOut = {
      type: 'subscribe',
      payload: {
        topics: ['activeMissions'],
      },
    };

    console.log('PositionsFeedHandler: Subscribing positions...');
    sendMessage(subscribeMsg);

    return () => {
      console.log('PositionsFeedHandler: Unsubscribing positions...');
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe',
        payload: {
          topics: ['activeMissions'],
        },
      };
      sendMessage(unsubscribeMsg);
    };
  }, [isConnected, sendMessage]);

  // positionsDirty / positionsReady geldiğinde react-query invalidate
  useEffect(() => {
    const unsubscribe = subscribeMessages(msg => {
      if (msg.type === 'positionsDirty' || msg.type === 'positionClosedDetail') {
        const payload = msg.payload as PositionsDirtyPayload | undefined;
        console.log(
          'PositionsFeedHandler: positionsDirty received',
          payload?.reason,
        );

        queryClient.invalidateQueries({ queryKey: ['market-feed'] });
        queryClient.invalidateQueries({ queryKey: ['wallet'] });
      }

      if (msg.type === 'positionsReady') {
        console.log('PositionsFeedHandler: positionsReady received');

        queryClient.invalidateQueries({ queryKey: ['market-feed'] });
        queryClient.invalidateQueries({ queryKey: ['wallet'] });
      }
    });

    return () => {
      unsubscribe();
    };
  }, [subscribeMessages, queryClient]);

  return null;
};
