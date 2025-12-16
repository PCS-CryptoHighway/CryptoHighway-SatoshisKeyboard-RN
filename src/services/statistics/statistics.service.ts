import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import { IUserStats, Title } from './statistics.types';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Statistics');

export const getUserStats = async (userId: string, title: Title) => {
  try {
    const { data, error } = await apiClient.get<IUserStats>(
      `/statistics/${userId}/${title}`,
    );
    if (error) {
      throw error;
    }
    return { data, error: undefined };
  } catch (error) {
    logger.error('getUserStats error', error);
    return { data: undefined, error: toAppError(error) };
  }
};
