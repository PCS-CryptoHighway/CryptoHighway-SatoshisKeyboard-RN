import { useEffect, useState } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { useAuthStore } from '../store/authStore';
import {
  EquityUpdatePayload,
  WSMessageOut,
} from '../providers/WebSocketProvider/types';
import { useQueryClient } from '@tanstack/react-query';

type UpnlState = {
  balanceUsd?: string;
  projectedUsd?: string;
  unrealizedPnlUsd?: string;
};

export const useUnrealizedPnl = (isEnabled: boolean = true) => {
  const { sendMessage, isConnected, subscribeMessages } = useWebSocket();
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();
  const [state, setState] = useState<UpnlState>({});
  const [hasPositions, setHasPositions] = useState(false);

  // positions feed boş mu kontrol et
  useEffect(() => {
    const computeHasPositions = () => {
      const data = queryClient.getQueryData<any>(['market-feed', 'positions']);
      const pages = data?.pages as Array<{ data?: any[] }> | undefined;
      const has =
        Array.isArray(pages) &&
        pages.some(p => Array.isArray(p.data) && p.data.length > 0);
      setHasPositions(Boolean(has));
    };

    computeHasPositions();
    const unsubscribe = queryClient.getQueryCache().subscribe(() => {
      computeHasPositions();
    });
    return unsubscribe;
  }, [queryClient]);

  useEffect(() => {
    if (!isEnabled || !isConnected || !uid || !hasPositions) return;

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
      // Temizleme: pozisyonlar kapandıysa eski upnl state'ini sıfırla
      setState({});
    };
  }, [isEnabled, isConnected, sendMessage, uid, hasPositions]);

  // Listen for equityUpdate messages and update wallet cache
  useEffect(() => {
    if (!isEnabled || !uid || !hasPositions) {
      // pozisyon yokken state'i boşalt
      setState({});
      return;
    }

    return subscribeMessages(message => {
      if (message.type !== 'equityUpdate') return;
      const payload = message.payload as EquityUpdatePayload;
      if (!payload?.userId || payload.userId !== uid) return;

      setState({
        balanceUsd: payload.balanceUsd,
        projectedUsd: payload.projectedUsd,
        unrealizedPnlUsd: payload.unrealizedPnlUsd,
      });
    });
  }, [isEnabled, subscribeMessages, uid, hasPositions]);

  return state;
};
