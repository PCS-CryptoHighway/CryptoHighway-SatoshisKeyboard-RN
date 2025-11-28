import { useEffect } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import {
  PnlUpdatePayload,
  WSMessageOut,
} from '../providers/WebSocketProvider/types';
import { useQueryClient } from '@tanstack/react-query';
import { IPosition } from '../services/market/market.types';
import { createUILogger } from '../utils/logger';

type PositionsQueryData = {
  pages: Array<{ data: IPosition[]; cursor?: string; limit?: number }>;
  pageParams: unknown[];
};

type NormalizedPnlUpdate = {
  positionId: string;
  pnl: string;
};

// --- Helper fonksiyonun aynen kalıyor ---
const normalizePnlUpdates = (payload: unknown): NormalizedPnlUpdate[] => {
  const sanitizeEntry = (entry: unknown): NormalizedPnlUpdate | null => {
    if (!entry || typeof entry !== 'object') return null;
    const { positionId, pnl } = entry as Partial<PnlUpdatePayload>;
    if (typeof positionId !== 'string') return null;
    if (pnl === undefined || pnl === null) return null;
    return {
      positionId,
      pnl: typeof pnl === 'number' ? pnl.toString() : String(pnl),
    };
  };

  const entries = (() => {
    if (Array.isArray(payload)) return payload;
    if (payload && typeof payload === 'object') {
      const candidate =
        (payload as { updates?: unknown }).updates ??
        (payload as { data?: unknown }).data ??
        (payload as { positions?: unknown }).positions;
      if (Array.isArray(candidate)) return candidate;
      return [payload];
    }
    return [];
  })();

  return entries
    .map(item => sanitizeEntry(item))
    .filter((item): item is NormalizedPnlUpdate => Boolean(item));
};

const logger = createUILogger('MarketData');

/**
 * WebSocket ile PnL güncellemelerini dinler.
 * Parametre almaz. Bağlandığı anda kullanıcının TÜM açık pozisyonlarını dinlemeye başlar.
 * Sadece component mount olduğunda veya bağlantı koptuğunda çalışır.
 */
export const useMarketData = (isEnabled: boolean = true) => {
  const { sendMessage, lastMessage, isConnected } = useWebSocket();
  const queryClient = useQueryClient();

  // 1. ABONELİK YÖNETİMİ (Sadece 1 kez çalışır)
  useEffect(() => {
    if (!isEnabled || !isConnected) return;

    logger.info('Subscribing to global PnL stream');

    const subscribeMsg: WSMessageOut = {
      type: 'subscribe',
      payload: {
        topics: ['pnl', 'positions'],
        positionIds: [],
      },
    };
    sendMessage(subscribeMsg);

    return () => {
      logger.info('Unsubscribing from PnL stream');
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe',
        payload: {
          topics: ['pnl', 'positions'],
          positionIds: [],
        },
      };
      sendMessage(unsubscribeMsg);
    };
  }, [isConnected, isEnabled, sendMessage]);

  useEffect(() => {
    if (!isEnabled) return;
    if (lastMessage?.type !== 'pnlUpdate') return;

    const updates = normalizePnlUpdates(lastMessage.payload);
    if (updates.length === 0) return;

    logger.debug('PnL update received', { count: updates.length });

    const updateMap = new Map(
      updates.map(update => [update.positionId, update.pnl]),
    );

    queryClient.setQueryData<PositionsQueryData>(
      ['market-feed', 'positions'],
      oldData => {
        if (!oldData) return oldData;

        let hasChanges = false;
        const pages = oldData.pages.map(page => {
          let pageChanged = false;
          const data = page.data.map(position => {
            const nextPnl = updateMap.get(position.id);

            // Eğer güncelleme bu pozisyon için değilse veya değer aynıysa elleme
            if (nextPnl === undefined || position.pnlUsd === nextPnl) {
              return position;
            }

            pageChanged = true;
            hasChanges = true;
            return {
              ...position,
              pnlUsd: nextPnl,
            };
          });

          return pageChanged ? { ...page, data } : page;
        });

        return hasChanges ? { ...oldData, pages } : oldData;
      },
    );
  }, [lastMessage, queryClient, isEnabled]);

  useEffect(() => {
    if (!isEnabled) return;
    if (lastMessage?.type !== 'positionsDirty') return;

    const payload = lastMessage.payload as { reason: string };
    const reason = payload.reason;

    logger.info('Market structure changed', { reason });
    queryClient.invalidateQueries({ queryKey: ['market-feed', 'positions'] });
    queryClient.invalidateQueries({ queryKey: ['market-feed', 'orders'] });
    if (reason === 'CLOSED') {
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'trades'] });
    }
    queryClient.invalidateQueries({ queryKey: ['wallet'] });
  }, [lastMessage, queryClient, isEnabled]);
};
