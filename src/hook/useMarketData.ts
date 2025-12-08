import { useEffect, useRef } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import {
  PnlUpdatePayload,
  WSMessageOut,
} from '../providers/WebSocketProvider/types';
import { useQueryClient } from '@tanstack/react-query';
import { IPosition } from '../services/market/market.types';
import { createUILogger } from '../utils/logger';
import throttle from 'lodash/throttle';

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
  const { sendMessage, isConnected, subscribeMessages } = useWebSocket();
  const queryClient = useQueryClient();

  // Throttle edilmiş update fonksiyonunu ref içinde tutuyoruz
  // Böylece her render'da yeniden oluşturulmuyor.
  const throttledUpdate = useRef(
    throttle((updates: NormalizedPnlUpdate[]) => {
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
    }, 1000), // 1 saniyede en fazla 1 güncelleme
  ).current;

  // Cleanup throttle on unmount
  useEffect(() => {
    return () => {
      throttledUpdate.cancel();
    };
  }, [throttledUpdate]);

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

    return subscribeMessages(message => {
      if (message.type === 'pnlUpdate') {
        const updates = normalizePnlUpdates(message.payload);
        if (updates.length === 0) return;
        throttledUpdate(updates);
        return;
      }

      if (message.type === 'positionsDirty') {
        const payload = message.payload as { reason: string };
        const reason = payload?.reason;
        logger.info('Market structure changed', { reason });
        queryClient.invalidateQueries({
          queryKey: ['market-feed', 'positions'],
        });
        queryClient.invalidateQueries({ queryKey: ['market-feed', 'orders'] });
        queryClient.invalidateQueries({ queryKey: ['signal', 'positions'] }); // Signal positions
        if (reason === 'CLOSED') {
          queryClient.invalidateQueries({
            queryKey: ['market-feed', 'trades'],
          });
        }
        queryClient.invalidateQueries({ queryKey: ['wallet'] });
      }
    });
  }, [isEnabled, subscribeMessages, throttledUpdate, queryClient]);
};
