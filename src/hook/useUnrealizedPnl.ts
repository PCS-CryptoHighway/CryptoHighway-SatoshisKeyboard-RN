import { useEffect } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import {
  EquityUpdatePayload,
  WSMessageOut,
} from '../providers/WebSocketProvider/types';
import { IWallet } from '../services/profile/profile.types';

export const useUnrealizedPnl = (isEnabled: boolean = true) => {
  const { sendMessage, isConnected, subscribeMessages } = useWebSocket();
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isEnabled || !isConnected || !uid) return;

    const subscribeMsg: WSMessageOut = {
      type: 'subscribe',
      payload: {
        topics: ['pnl'],
        positionIds: [],
      },
    };
    sendMessage(subscribeMsg);

    return () => {
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe',
        payload: {
          topics: ['pnl'],
          positionIds: [],
        },
      };
      sendMessage(unsubscribeMsg);
    };
  }, [isEnabled, isConnected, sendMessage, uid]);

  // Listen for equityUpdate messages and update wallet cache
  useEffect(() => {
    if (!isEnabled || !uid) return;

    return subscribeMessages(message => {
      if (message.type !== 'equityUpdate') return;
      const payload = message.payload as EquityUpdatePayload;
      if (!payload?.userId || payload.userId !== uid) return;

      queryClient.setQueryData<IWallet>(['wallet', uid], old => {
        if (!old) return old;
        return {
          ...old,
          usdBalance: payload.balanceUsd ?? old.usdBalance,
          projectedUsd: payload.projectedUsd,
        };
      });
    });
  }, [isEnabled, subscribeMessages, queryClient, uid]);
};
