import { apiClient } from '../../../../../services/apiClient';
import {
  CreateSignalRequest,
  ICurrentSignal,
  ISignalCard,
  IPaginatedResponse,
  SignalHistoryParams,
  UpdateSignalRequest,
  ExecuteSignalData,
  CanExecuteResponse,
  SignalProgress,
  SignalReaction,
  SignalLeaderboardType,
  SignalLeaderboardResponse,
} from './signal.types';
import { toAppError } from '../../../../../utils/error';
import { createUILogger } from '../../../../../utils/logger';
import { IPosition } from '../../../../../services/market/market.types';
import { fromWireList } from '../../../../../services/market/market.wire';

// Server sözleşmesi (iOS `SignalService.swift` ile aynı): sinyal uçları
// `/intel` altında (Server `mission.route.ts`, app.ts `/intel`). 1.3'ün
// `/signals` yolu sunucuda yok.
const logger = createUILogger('Service:Signal');

export const createSignal = async (payload: CreateSignalRequest) => {
  try {
    const { data, error } = await apiClient.post<ICurrentSignal>(
      '/intel',
      payload,
    );
    if (error) {
      throw error;
    }
    logger.info('createSignal success', {
      id: data.id,
      truePositionLabel: data.truePositionLabel,
      marketTrend: data.marketTrend,
    });
    return data;
  } catch (error) {
    logger.error('createSignal error', error);
    throw toAppError(error);
  }
};

export const getCurrentSignal = async () => {
  try {
    const { data, error } = await apiClient.get<ICurrentSignal>(
      '/intel/current',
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

export const updateCurrentSignal = async (payload: UpdateSignalRequest) => {
  try {
    const { data, error } = await apiClient.patch<ICurrentSignal>(
      '/intel/current',
      payload,
    );
    if (error) {
      throw error;
    }
    logger.info('updateCurrentSignal success', {
      id: data.id,
      truePositionLabel: data.truePositionLabel,
      marketTrend: data.marketTrend,
    });
    return data;
  } catch (error) {
    logger.error('updateCurrentSignal error', error);
    throw toAppError(error);
  }
};

export const applySignal = async () => {
  try {
    const { data, error } = await apiClient.post<ICurrentSignal>(
      '/intel/apply',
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

export const executeSignal = async () => {
  try {
    const { data, error } = await apiClient.post<ExecuteSignalData>(
      '/intel/execute',
    );
    if (error) {
      throw error;
    }
    logger.info('executeSignal success', {
      applied: data.applied,
      action: data.action,
    });
    return data;
  } catch (error) {
    logger.error('executeSignal error', error);
    throw toAppError(error);
  }
};

export const canExecuteSignal = async () => {
  try {
    const { data, error } = await apiClient.get<CanExecuteResponse>(
      '/intel/can-execute',
    );
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('canExecuteSignal error', error);
    throw toAppError(error);
  }
};

export const getSignalProgress = async () => {
  try {
    const { data, error } = await apiClient.get<SignalProgress>(
      '/intel/progress',
    );
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('getSignalProgress error', error);
    throw toAppError(error);
  }
};

export const getSignalReactions = async (signalId: string) => {
  try {
    const { data, error } = await apiClient.get<SignalReaction[]>(
      `/intel/${signalId}/reactions`,
    );
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('getSignalReactions error', error);
    throw toAppError(error);
  }
};

export const reactToSignal = async (signalId: string, emoji: string) => {
  try {
    const { data, error } = await apiClient.post(
      `/intel/${signalId}/react`,
      { emoji },
    );
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('reactToSignal error', error);
    throw toAppError(error);
  }
};

export const getSignalLeaderboard = async (
  type: SignalLeaderboardType,
  limit: number = 50,
) => {
  try {
    // İki ayrı sunucu rotası (`/intel/leaderboard/streak|executions`); yol
    // sabit yazılır ki sözleşme nöbeti ikisini de görsün.
    const options = { params: { limit } };
    const { data, error } =
      type === 'streak'
        ? await apiClient.get<SignalLeaderboardResponse>(
            '/intel/leaderboard/streak',
            options,
          )
        : await apiClient.get<SignalLeaderboardResponse>(
            '/intel/leaderboard/executions',
            options,
          );
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('getSignalLeaderboard error', error);
    throw toAppError(error);
  }
};

export const getSignalPositions = async () => {
  try {
    // Sinyal pozisyonları kendi ucundan (sunucu MISSION kaynağını süzer ve
    // `/active-intel` ile aynı alanları üretir). Sayım alanı dönmez.
    const {
      data,
      error,
      count: countResponse,
    } = await apiClient.get<IPosition[]>('/intel/positions');
    if (error) {
      throw error;
    }
    logger.info('getSignalPositions success', {
      count: data.length,
      totalCount: countResponse ?? null,
    });
    return { data: fromWireList(data), count: countResponse };
  } catch (error) {
    logger.error('getSignalPositions error', error);
    throw toAppError(error);
  }
};

export const getSignalHistory = async (
  params: SignalHistoryParams,
): Promise<IPaginatedResponse<ICurrentSignal>> => {
  try {
    const { data, error, cursor, limit } =
      await apiClient.get<ICurrentSignal[]>('/intel/history', {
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
      '/intel/cards',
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
