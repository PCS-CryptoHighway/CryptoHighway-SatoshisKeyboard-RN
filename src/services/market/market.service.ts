import {
  IOrder,
  IOrderCreate,
  IOrderUpdate,
  IPosition,
  IPositionUpdate,
  ITrades,
  IAddOrderToPosition,
  ITpSlWriteResult,
} from './market.types';
import { apiClient } from '../apiClient';
import { AppError, toAppError } from '../../utils/error';
import { ListParams } from '../apiClient';
import { createUILogger } from '../../utils/logger';
import {
  SIDE_SEMANTICS_HEADERS,
  TP_SL_SEMANTICS_HEADERS,
  fromWire,
  fromWireList,
  toCloseAllSide,
  toCreateOrderBody,
  toTpSlBody,
} from './market.wire';

// Server sözleşmesi (iOS ile aynı): emirler `/processing-queue`, pozisyonlar
// `/active-intel`. 1.3'ün `/orders` ve `/positions` yolları sunucuda yok
// (`/orders` artık lonca modülü). Gövde ve yön çevirisi `market.wire.ts`'te.

const logger = createUILogger('Service:Market');

/**
 * Bekleyen emre TP/SL yazılamaz: sunucu `PUT /processing-queue/:id`
 * gövdesini okumuyor (`deployment.controller.ts` `editOrderHandler` boş komut
 * geçer; şema notu "SL/TP no longer supported"). İstek atılsaydı 200 dönüp
 * hiçbir şey kaydetmeyecekti — oyuncuya "kaydedildi" yalanı. Bu yüzden istek
 * atılmaz, dürüst hata döner; TP/SL emir dolduktan sonra pozisyona yazılır.
 */
const orderTpSlUnsupported = (): AppError => ({
  code: 'OPERATION_NOT_ALLOWED',
  key: 'errors.auth.operationNotAllowed',
  message:
    'Take profit / stop loss cannot be set on a pending order. Set it on the position once the order fills.',
});

export const createOrder = async (order: IOrderCreate) => {
  try {
    const { data, error } = await apiClient.post<IOrder>(
      '/processing-queue',
      toCreateOrderBody(order),
      { headers: { ...SIDE_SEMANTICS_HEADERS } },
    );
    if (error) {
      throw error;
    }
    return fromWire(data);
  } catch (error) {
    logger.error('createOrder error', error);
    throw toAppError(error);
  }
};

export const updateOrder = async (id: string, _order: IOrderUpdate) => {
  logger.warn('updateOrder refused: TP/SL on pending orders is not supported', {
    id,
  });
  throw orderTpSlUnsupported();
};

export const closeOrder = async (id: string) => {
  try {
    const { error } = await apiClient.post(`/processing-queue/${id}/close`);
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
    } = await apiClient.get<IOrder[]>('/processing-queue', {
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
    return {
      data: fromWireList(data),
      cursor: cursorResponse,
      limit: limitResponse,
    };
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
    } = await apiClient.get<IPosition[]>('/active-intel', {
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
      data: fromWireList(data),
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
    const { data, error } = await apiClient.put<ITpSlWriteResult>(
      `/active-intel/${id}`,
      toTpSlBody(position),
      { headers: { ...TP_SL_SEMANTICS_HEADERS } },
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
    const { error } = await apiClient.post(`/active-intel/${id}/close`);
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
    } = await apiClient.get<ITrades[]>('/active-intel', {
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
    return {
      data: fromWireList(data),
      cursor: cursorResponse,
      limit: limitResponse,
    };
  } catch (error) {
    logger.error('getTrades error', error);
    throw toAppError(error);
  }
};

export type CloseAllSide = 'LONG' | 'SHORT';

export const closeAllPositions = async (side?: CloseAllSide) => {
  try {
    const wireSide = toCloseAllSide(side);
    const { error } = await apiClient.delete('/active-intel/close-all', {
      params: wireSide ? { side: wireSide } : undefined,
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
    const { data, error } = await apiClient.put<ITpSlWriteResult>(
      `/active-intel/${id}`,
      toTpSlBody(order),
      { headers: { ...TP_SL_SEMANTICS_HEADERS } },
    );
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
  _order: IAddOrderToPosition,
): Promise<IOrder> => {
  logger.warn('addOrderToOrder refused: TP/SL on pending orders is not supported', {
    id,
  });
  throw orderTpSlUnsupported();
};

export const harvestOpenPositionsProfits = async () => {
  try {
    const { error } = await apiClient.post('/active-intel/harvest-profits');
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
      '/active-intel/harvest-profits/preview',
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
