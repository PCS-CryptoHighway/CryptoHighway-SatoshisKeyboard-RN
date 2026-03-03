import { apiClient, ListParams } from '../apiClient';
import {
  ITradePair,
  IMarketSnapshot,
  IMarketOrder,
  IMarketQuote,
  CreateLimitOrderPayload,
  MarketBuyPayload,
  MarketSellPayload,
  GetMarketQuoteParams,
  IMarketTrade,
} from './marketplace.types';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Marketplace');

// ===================== Trades =====================

/**
 * Kullanıcının geçmiş işlemlerini listeler
 */
export const getUserTrades = async ({ cursor, limit = 20 }: ListParams) => {
  try {
    const {
      data,
      cursor: nextCursor,
      error,
    } = await apiClient.get<IMarketTrade[]>('/marketplace/trades/me', {
      params: { cursor, limit },
    });

    if (error) {
      throw error;
    }

    return { data, cursor: nextCursor ?? null };
  } catch (error) {
    logger.error('getUserTrades error', error);
    throw toAppError(error);
  }
};

// ===================== Trade Pairs =====================

/**
 * Tüm aktif trade pair'leri listeler
 */
export const getTradePairs = async () => {
  try {
    const { data, error } = await apiClient.get<ITradePair[]>(
      '/marketplace/pairs',
    );
    if (error) {
      logger.error('getTradePairs error', error);
      throw toAppError(error);
    }
    logger.info('getTradePairs success', { count: data.length });
    return { data };
  } catch (error) {
    logger.error('getTradePairs error', error);
    throw toAppError(error);
  }
};

/**
 * Belirli bir base item için mevcut trade pair'leri listeler
 */
export const getPairsForItem = async (baseItemId: string) => {
  try {
    const { data, error } = await apiClient.get<ITradePair[]>(
      `/marketplace/pairs/for-item/${baseItemId}`,
    );
    if (error) {
      logger.error('getPairsForItem error', error);
      throw toAppError(error);
    }
    logger.info('getPairsForItem success', { baseItemId, count: data.length });
    return { data };
  } catch (error) {
    logger.error('getPairsForItem error', error);
    throw toAppError(error);
  }
};

// ===================== Snapshot (Order Book) =====================

/**
 * Bir paritenin anlık order book durumunu getirir
 */
export const getMarketSnapshot = async (pairId: string) => {
  try {
    const { data, error } = await apiClient.get<IMarketSnapshot>(
      `/marketplace/snapshot/${pairId}`,
    );
    if (error) {
      logger.error('getMarketSnapshot error', error);
      throw toAppError(error);
    }
    logger.info('getMarketSnapshot success', { pairId });
    return data;
  } catch (error) {
    logger.error('getMarketSnapshot error', error);
    throw toAppError(error);
  }
};

// ===================== Orders =====================

/**
 * Limit order oluşturur
 */
export const createLimitOrder = async (payload: CreateLimitOrderPayload) => {
  try {
    const { data, error } = await apiClient.post<IMarketOrder>(
      '/marketplace/orders',
      payload,
    );
    if (error) {
      logger.error('createLimitOrder error', error);
      throw toAppError(error);
    }
    logger.info('createLimitOrder success', { orderId: data.id });
    return data;
  } catch (error) {
    logger.error('createLimitOrder error', error);
    throw toAppError(error);
  }
};

/**
 * Kullanıcının emirlerini listeler
 */
export const getUserOrders = async (params?: ListParams) => {
  try {
    const { data, error, cursor, limit } = await apiClient.get<IMarketOrder[]>(
      '/marketplace/orders',
      { params },
    );
    if (error) {
      logger.error('getUserOrders error', error);
      throw toAppError(error);
    }
    logger.info('getUserOrders success', { count: data.length });
    return { data, cursor, limit };
  } catch (error) {
    logger.error('getUserOrders error', error);
    throw toAppError(error);
  }
};

/**
 * Kullanıcının emir geçmişini cursor pagination ile listeler
 * Backend response: { data: IMarketOrder[], meta: { nextCursor, hasNextPage } }
 */
export const getUserOrdersHistory = async ({
  cursor,
  limit = 10,
  sort = 'createdAt:desc',
  query = 'type==LIMIT',
}: {
  cursor?: string | null;
  limit?: number;
  sort?: string;
  query?: string;
}) => {
  try {
    const response = await apiClient.get<IMarketOrder[]>(
      '/marketplace/orders',
      {
        params: {
          cursor: cursor ?? undefined,
          limit,
          sort,
          query,
        },
      },
    );

    if (response.error) {
      logger.error('getUserOrdersHistory error', response.error);
      throw toAppError(response.error);
    }

    const typedMeta = ((response as { meta?: unknown }).meta ?? {}) as {
      nextCursor?: string | null;
      hasNextPage?: boolean;
    };

    return {
      data: response.data ?? [],
      meta: {
        nextCursor: typedMeta.nextCursor ?? null,
        hasNextPage: typedMeta.hasNextPage ?? false,
      },
    };
  } catch (error) {
    logger.error('getUserOrdersHistory error', error);
    throw toAppError(error);
  }
};

/**
 * Bir emri iptal eder
 */
export const cancelOrder = async (orderId: string) => {
  try {
    const { error } = await apiClient.delete(`/marketplace/orders/${orderId}`);
    if (error) {
      logger.error('cancelOrder error', error);
      throw toAppError(error);
    }
    logger.info('cancelOrder success', { orderId });
  } catch (error) {
    logger.error('cancelOrder error', error);
    throw toAppError(error);
  }
};

// ===================== Market Orders (Instant) =====================

/**
 * Market fiyatından satın alır
 */
export const marketBuy = async (payload: MarketBuyPayload) => {
  try {
    const { data, error } = await apiClient.post<{ trades: any[] }>(
      '/marketplace/market/buy',
      payload,
    );
    if (error) {
      logger.error('marketBuy error', error);
      throw toAppError(error);
    }
    logger.info('marketBuy success', {
      tradesCount: data?.trades?.length ?? 0,
    });
    return data;
  } catch (error) {
    logger.error('marketBuy error', error);
    throw toAppError(error);
  }
};

/**
 * Market fiyatından satar
 */
export const marketSell = async (payload: MarketSellPayload) => {
  try {
    const { data, error } = await apiClient.post<{ trades: any[] }>(
      '/marketplace/market/sell',
      payload,
    );
    if (error) {
      logger.error('marketSell error', error);
      throw toAppError(error);
    }
    logger.info('marketSell success', {
      tradesCount: data?.trades?.length ?? 0,
    });
    return data;
  } catch (error) {
    logger.error('marketSell error', error);
    throw toAppError(error);
  }
};

/**
 * İşlem öncesi fiyat tahmini alır
 */
export const getMarketQuote = async (params: GetMarketQuoteParams) => {
  try {
    const { data, error } = await apiClient.get<IMarketQuote>(
      '/marketplace/market/quote',
      { params },
    );
    if (error) {
      logger.error('getMarketQuote error', error);
      throw toAppError(error);
    }
    logger.info('getMarketQuote success', params);
    return data;
  } catch (error) {
    logger.error('getMarketQuote error', error);
    throw toAppError(error);
  }
};
