import { apiClient } from '../apiClient';
import { IGame } from './game.types';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Game');

export const getGames = async () => {
  try {
    const { data, error } = await apiClient.get<IGame[]>('/games');
    if (error) {
      throw error;
    }
    logger.info('getGames success', { count: data.length });
    return data;
  } catch (error) {
    logger.error('getGames error', error);
    throw toAppError(error);
  }
};
