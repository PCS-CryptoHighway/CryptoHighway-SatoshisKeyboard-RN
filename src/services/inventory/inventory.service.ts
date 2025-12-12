import { apiClient, ListParams } from '../apiClient';
import { ILFAGameItem, IUserItem } from './inventory.types';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Inventory');

export const getUserItems = async (
  userId: string,
  { cursor, limit }: ListParams,
) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IUserItem[]>(`/users/${userId}/items`, {
      params: { cursor, limit },
    });
    if (error) {
      logger.error('getUserItems error', error);
      throw toAppError(error);
    }
    logger.info('getUserItems success', {
      userId,
      count: data.length,
      cursor: cursorResponse ?? null,
      limit: limitResponse ?? null,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getUserItems error', error);
    throw toAppError(error);
  }
};

export const getLFAGameItems = async (userId: string) => {
  try {
    const { data, error } = await apiClient.get<ILFAGameItem[]>(
      `/users/${userId}/items/game/lfa`,
    );
    if (error) {
      logger.error('getLFAGameItems error', error);
      throw toAppError(error);
    }
    logger.info('getLFAGameItems success', {
      userId,
      count: data.length,
    });
    return { data };
  } catch (error) {
    logger.error('getLFAGameItems error', error);
    throw toAppError(error);
  }
};
