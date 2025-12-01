import { apiClient } from '../apiClient';
import { ICurrentSignal } from './signal.types';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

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
