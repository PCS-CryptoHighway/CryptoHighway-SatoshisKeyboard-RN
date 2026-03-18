import { apiClient } from '../../../../../services/apiClient';
import {
  ICurrentSignal,
  ISignalCard,
  IPaginatedResponse,
} from './signal.types';
import { toAppError } from '../../../../../utils/error';
import { createUILogger } from '../../../../../utils/logger';
import { IPosition } from '../../../../../services/market/market.types';

const logger = createUILogger('Service:Signal');

export const getCurrentSignal = async () => {
  try {
    const { data, error } = await apiClient.get<ICurrentSignal>(
      '/signals/current',
    );
    if (error) {
      throw error;
    }
    logger.info('getCurrentSignal success', {
      id: data.id,
      truePositionLabel: data.truePositionLabel,
      marketTrend: data.marketTrend,
    });
    return data;
  } catch (error) {
    logger.error('getCurrentSignal error', error);
    throw toAppError(error);
  }
};

export const applySignal = async () => {
  try {
    const { data, error } = await apiClient.post<ICurrentSignal>(
      '/signals/apply',
    );
    if (error) {
      throw error;
    }
    logger.info('applySignal success', {
      id: data?.id ?? null,
    });
    return data;
  } catch (error) {
    logger.error('applySignal error', error);
    throw toAppError(error);
  }
};

export const getSignalPositions = async () => {
  try {
    const {
      data,
      error,
      count: countResponse,
    } = await apiClient.get<IPosition[]>('/positions', {
      params: { query: ['status==OPEN', 'source==SIGNAL'] },
    });
    if (error) {
      throw error;
    }
    logger.info('getSignalPositions success', {
      count: data.length,
      totalCount: countResponse ?? null,
    });
    return { data, count: countResponse };
  } catch (error) {
    logger.error('getSignalPositions error', error);
    throw toAppError(error);
  }
};

type SignalHistoryParams = {
  cursor?: string;
  limit?: number;
  from?: string;
  to?: string;
  includeCurrent?: boolean;
};

export const getSignalHistory = async (
  params: SignalHistoryParams,
): Promise<IPaginatedResponse<ICurrentSignal>> => {
  try {
    const { data, error, cursor, limit } =
      await apiClient.get<ICurrentSignal[]>('/signals/history', {
        params: {
          cursor: params.cursor,
          limit: params.limit ?? 20,
          ...(params.from && { from: params.from }),
          ...(params.to && { to: params.to }),
          ...(params.includeCurrent !== undefined && {
            includeCurrent: String(params.includeCurrent),
          }),
        },
      });
    if (error) {
      throw error;
    }
    logger.info('getSignalHistory success', {
      count: data.length,
    });
    return { data, cursor, limit: limit ?? 20 };
  } catch (error) {
    logger.error('getSignalHistory error', error);
    throw toAppError(error);
  }
};

export const getSignalCards = async (
  params: SignalHistoryParams,
): Promise<IPaginatedResponse<ISignalCard>> => {
  try {
    const { data, error, cursor, limit } = await apiClient.get<ISignalCard[]>(
      '/signals/cards',
      {
        params: {
          cursor: params.cursor,
          limit: params.limit ?? 20,
          ...(params.from && { from: params.from }),
          ...(params.to && { to: params.to }),
          ...(params.includeCurrent !== undefined && {
            includeCurrent: String(params.includeCurrent),
          }),
        },
      },
    );
    if (error) {
      throw error;
    }
    logger.info('getSignalCards success', {
      count: data.length,
    });
    return { data, cursor, limit: limit ?? 20 };
  } catch (error) {
    logger.error('getSignalCards error', error);
    throw toAppError(error);
  }
};
