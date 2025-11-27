import { useEffect, useMemo, useRef } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { PnlUpdatePayload } from '../providers/WebSocketProvider/types';
import { WSMessageOut } from '../providers/WebSocketProvider/types';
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

const normalizePnlUpdates = (payload: unknown): NormalizedPnlUpdate[] => {
  const sanitizeEntry = (entry: unknown): NormalizedPnlUpdate | null => {
    if (!entry || typeof entry !== 'object') {
      return null;
    }

    const { positionId, pnl } = entry as Partial<PnlUpdatePayload>;

    if (typeof positionId !== 'string') {
      return null;
    }

    if (pnl === undefined || pnl === null) {
      return null;
    }

    return {
      positionId,
      pnl: typeof pnl === 'number' ? pnl.toString() : String(pnl),
    };
  };

  const entries = (() => {
    if (Array.isArray(payload)) {
      return payload;
    }

    if (payload && typeof payload === 'object') {
      const candidate =
        (payload as { updates?: unknown }).updates ??
        (payload as { data?: unknown }).data ??
        (payload as { positions?: unknown }).positions;
      if (Array.isArray(candidate)) {
        return candidate;
      }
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
 * WebSocket ile PnL güncellemelerini dinler ve React Query cache'ini günceller
 * MarketScreen'de kullanılmalı - positions listesindeki PnL değerlerini realtime günceller
 * positionIds parametresi hangi pozisyonların dinleneceğini belirler
 */
export const useMarketData = (positionIds: string[]) => {
  const { sendMessage, lastMessage, isConnected } = useWebSocket();
  const queryClient = useQueryClient();
  const subscribedIdsRef = useRef<string[]>([]);

  const normalizedIds = useMemo(() => {
    const unique = Array.from(new Set(positionIds.filter(Boolean)));
    unique.sort();
    return unique;
  }, [positionIds]);
  const idsKey = normalizedIds.join(',');
  const subscribeIds = useMemo(() => {
    if (!idsKey) {
      return [];
    }
    return idsKey.split(',').filter(Boolean);
  }, [idsKey]);

  // WebSocket'e incremental olarak abone ol / çık
  useEffect(() => {
    if (!isConnected) return;

    const prevIds = subscribedIdsRef.current;
    const nextIds = subscribeIds;

    if (nextIds.length === 0 && prevIds.length === 0) {
      return;
    }

    const idsToSubscribe = nextIds.filter(id => id && !prevIds.includes(id));
    const idsToUnsubscribe = prevIds.filter(id => !nextIds.includes(id));

    if (idsToSubscribe.length > 0) {
      logger.info('Subscribing PnL stream', { ids: idsToSubscribe });
      const subscribeMsg: WSMessageOut = {
        type: 'subscribe',
        payload: {
          topics: ['pnl'],
          positionIds: idsToSubscribe,
        },
      };
      sendMessage(subscribeMsg);
    }

    if (idsToUnsubscribe.length > 0) {
      logger.info('Unsubscribing PnL stream', { ids: idsToUnsubscribe });
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe',
        payload: {
          topics: ['pnl'],
          positionIds: idsToUnsubscribe,
        },
      };
      sendMessage(unsubscribeMsg);
    }

    subscribedIdsRef.current = nextIds;
  }, [isConnected, sendMessage, subscribeIds]);

  // bağlantı koptuğunda referansı sıfırla
  useEffect(() => {
    if (!isConnected && subscribedIdsRef.current.length > 0) {
      logger.debug('Connection lost, clearing subscription cache');
      subscribedIdsRef.current = [];
    }
  }, [isConnected]);

  // unmount olurken tüm abonelikleri kapat
  useEffect(
    () => () => {
      if (subscribedIdsRef.current.length === 0) return;
      logger.info('Component unmounted, unsubscribing all PnL streams');
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe',
        payload: {
          topics: ['pnl'],
          positionIds: subscribedIdsRef.current,
        },
      };
      sendMessage(unsubscribeMsg);
      subscribedIdsRef.current = [];
    },
    [sendMessage],
  );

  // PnL update'lerini dinle ve cache'i güncelle
  useEffect(() => {
    if (lastMessage?.type !== 'pnlUpdate') return;

    const updates = normalizePnlUpdates(lastMessage.payload);
    if (updates.length === 0) return;
    logger.debug('PnL update received', { count: updates.length });

    const updateMap = new Map(
      updates.map(update => [update.positionId, update.pnl]),
    );

    // React Query cache'ini güncelle
    queryClient.setQueryData<PositionsQueryData>(
      ['market-feed', 'positions'],
      oldData => {
        if (!oldData) return oldData;

        let hasChanges = false;

        const pages = oldData.pages.map(page => {
          let pageChanged = false;
          const data = page.data.map(position => {
            const nextPnl = updateMap.get(position.id);
            if (nextPnl === undefined) {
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

        if (!hasChanges) {
          logger.debug('No matching positions for the PnL update');
          return oldData;
        }

        return {
          ...oldData,
          pages,
        };
      },
    );
  }, [lastMessage, queryClient]);
};
