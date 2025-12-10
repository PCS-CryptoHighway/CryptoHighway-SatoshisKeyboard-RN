// PositionsFeedHandler.tsx
import React, { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { WSMessageOut } from '../providers/WebSocketProvider/types';

type PositionsDirtyPayload = {
  reason?: 'CREATED' | 'CLOSED' | string;
};

export const PositionsFeedHandler = () => {
  const { subscribeMessages, sendMessage, isConnected } = useWebSocket();
  const queryClient = useQueryClient();

  // WS positions topiğine subscribe / unsubscribe
  useEffect(() => {
    if (!isConnected) return;

    const subscribeMsg: WSMessageOut = {
      type: 'subscribe',
      payload: {
        topics: ['positions'],
        positionIds: [], // backend bunu böyle bekliyordu zaten
      },
    };

    console.log('PositionsFeedHandler: Subscribing positions...');
    sendMessage(subscribeMsg);

    return () => {
      console.log('PositionsFeedHandler: Unsubscribing positions...');
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe',
        payload: {
          topics: ['positions'],
        },
      };
      sendMessage(unsubscribeMsg);
    };
  }, [isConnected, sendMessage]);

  // positionsDirty / positionsReady geldiğinde react-query invalidate
  useEffect(() => {
    const unsubscribe = subscribeMessages(msg => {
      if (msg.type === 'positionsDirty') {
        const payload = msg.payload as PositionsDirtyPayload | undefined;
        console.log(
          'PositionsFeedHandler: positionsDirty received',
          payload?.reason,
        );

        // type'ı siktir et, komple invalid et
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
