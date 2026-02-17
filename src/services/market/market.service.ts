import {
  IOrder,
  IOrderCreate,
  IOrderUpdate,
  IPosition,
  IPositionUpdate,
  ITrades,
  IAddOrderToPosition,
} from './market.types';
import { apiClient } from '../apiClient';
import { toAppError } from '../../utils/error';
import { ListParams } from '../apiClient';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Market');

const appendUsdtPair = (symbol: string) => {
  if (!symbol) {
    return symbol;
  }
  const normalized = symbol.trim().toUpperCase();
  return normalized.endsWith('USDT') ? normalized : `${normalized}USDT`;
};

const normalizeOrderPayload = (order: IOrderCreate): IOrderCreate => ({
  ...order,
  symbol: appendUsdtPair(order.symbol),
});

export const createOrder = async (order: IOrderCreate) => {
  try {
    const payload = normalizeOrderPayload(order);
    const { data, error } = await apiClient.post<IOrder>('/orders', payload);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('createOrder error', error);
    throw toAppError(error);
  }
};

export const updateOrder = async (id: string, order: IOrderUpdate) => {
  try {
    const { data, error } = await apiClient.put<IOrder>(`/orders/${id}`, order);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('updateOrder error', error);
    throw toAppError(error);
  }
};

export const closeOrder = async (id: string) => {
  try {
    const { error } = await apiClient.post(`/orders/${id}/close`);
    if (error) {
      throw error;
    }
    logger.info('closeOrder success', { id });
    return;
  } catch (error) {
    logger.error('closeOrder error', error);
    throw toAppError(error);
  }
};

export const getOrders = async ({ cursor, limit }: ListParams) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IOrder[]>('/orders', {
      params: { cursor, limit, query: ['status==PENDING'] },
    });
    if (error) {
      throw error;
    }
    logger.info('getOrders success', {
      count: data.length,
      cursor: cursorResponse ?? null,
      limit: limitResponse ?? null,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getOrders error', error);
    throw toAppError(error);
  }
};

export const getPositions = async ({ cursor, limit }: ListParams) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
      count: countResponse,
    } = await apiClient.get<IPosition[]>('/positions', {
      params: { cursor, limit, query: ['status==OPEN'] },
    });
    if (error) {
      throw error;
    }
    logger.info('getPositions success', {
      count: data.length,
      cursor: cursorResponse ?? null,
      limit: limitResponse ?? null,
      totalCount: countResponse ?? null,
    });
    return {
      data,
      cursor: cursorResponse,
      limit: limitResponse,
      count: countResponse,
    };
  } catch (error) {
    logger.error('getPositions error', error);
    throw toAppError(error);
  }
};

export const updatePosition = async (id: string, position: IPositionUpdate) => {
  try {
    const { data, error } = await apiClient.put<IPosition>(
      `/positions/${id}`,
      position,
    );
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('updatePosition error', error);
    throw toAppError(error);
  }
};

export const closePosition = async (id: string) => {
  try {
    const { error } = await apiClient.post(`/positions/${id}/close`);
    if (error) {
      throw error;
    }
    logger.info('closePosition success', { id });
    return;
  } catch (error) {
    logger.error('closePosition error', error);
    throw toAppError(error);
  }
};

export const getTrades = async ({ cursor, limit }: ListParams) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<ITrades[]>('/positions', {
      params: { cursor, limit, query: ['status==CLOSED'] },
    });
    if (error) {
      throw error;
    }
    logger.info('getTrades success', {
      count: data.length,
      cursor: cursorResponse ?? null,
      limit: limitResponse ?? null,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getTrades error', error);
    throw toAppError(error);
  }
};

export type CloseAllSide = 'LONG' | 'SHORT';

export const closeAllPositions = async (side?: CloseAllSide) => {
  try {
    const { error } = await apiClient.delete('/positions/close-all', {
      params: side ? { side } : undefined,
    });
    if (error) {
      throw error;
    }
    logger.info('closeAllPositions success', { side: side ?? null });
    return;
  } catch (error) {
    logger.error('closeAllPositions error', error);
    throw toAppError(error);
  }
};

export const addOrderToPosition = async (
  id: string,
  order: IAddOrderToPosition,
) => {
  try {
    const { data, error } = await apiClient.put<IPosition>(`/positions/${id}`, {
      ...order,
    });
    if (error) {
      throw error;
    }
    logger.info('addOrderToPosition success', { id });
    return data;
  } catch (error) {
    logger.error('addOrderToPosition error', error);
    throw toAppError(error);
  }
};

export const addOrderToOrder = async (
  id: string,
  order: IAddOrderToPosition,
) => {
  try {
    const { data, error } = await apiClient.put<IOrder>(`/orders/${id}`, {
      ...order,
    });
    if (error) {
      throw error;
    }
    logger.info('useAddOrderToOrder success', { id });
    return data;
  } catch (error) {
    logger.error('useAddOrderToOrder error', error);
    throw toAppError(error);
  }
};

export const harvestOpenPositionsProfits = async () => {
  try {
    const { error } = await apiClient.post('/positions/harvest-profits');
    if (error) {
      throw error;
    }
    logger.info('harvestOpenPositionsProfits success');
    return;
  } catch (error) {
    logger.error('harvestOpenPositionsProfits error', error);
    throw toAppError(error);
  }
};

export type HarvestPreview = {
  harvested: number;
  totalProfitUsd: string;
  fee: {
    GOLD: number;
    PCS?: number;
  };
};

export const getHarvestProfitsCost = async () => {
  try {
    const { data, error } = await apiClient.get<HarvestPreview>(
      '/positions/harvest-profits/preview',
    );
    if (error) {
      throw error;
    }
    logger.info('getHarvestProfitsCost success', {
      harvested: data?.harvested ?? null,
      goldCost: data?.fee?.GOLD ?? null,
    });
    return data;
  } catch (error) {
    logger.error('getHarvestProfitsCost error', error);
    throw toAppError(error);
  }
};
