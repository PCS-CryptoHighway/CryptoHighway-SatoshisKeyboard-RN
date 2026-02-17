import { apiClient, ListParams } from '../apiClient';
import { EquipItemPayload, ILFAGameItem, IUserItem } from './inventory.types';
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

/**
 * Equipped itemleri slot bilgisiyle birlikte getirir.
 */
export const getEquippedLFAItems = async (userId: string) => {
  try {
    const { data, error } = await apiClient.get<ILFAGameItem[]>(
      `/users/${userId}/items/equipped/lfa`,
    );
    if (error) {
      logger.error('getEquippedLFAItems error', error);
      throw toAppError(error);
    }
    logger.info('getEquippedLFAItems success', {
      userId,
      count: data.length,
    });
    return { data };
  } catch (error) {
    logger.error('getEquippedLFAItems error', error);
    throw toAppError(error);
  }
};

/**
 * Bir itemi belirtilen slota takar.
 */
export const equipItem = async (userId: string, payload: EquipItemPayload) => {
  try {
    const { data, error } = await apiClient.post<{ id: string }>(
      `/users/${userId}/items/equip`,
      payload,
    );
    if (error) {
      logger.error('equipItem error', error);
      throw toAppError(error);
    }
    logger.info('equipItem success', { userId, ...payload });
    return { data };
  } catch (error) {
    logger.error('equipItem error', error);
    throw toAppError(error);
  }
};

/**
 * Belirtilen slot'taki itemi çıkarır.
 */
export const unequipItem = async (
  userId: string,
  gameSlug: string,
  slot: number,
) => {
  try {
    const { data, error } = await apiClient.delete<{ unequipped: boolean }>(
      `/users/${userId}/items/equip/${gameSlug}/${slot}`,
    );
    if (error) {
      logger.error('unequipItem error', error);
      throw toAppError(error);
    }
    logger.info('unequipItem success', { userId, gameSlug, slot });
    return { data };
  } catch (error) {
    logger.error('unequipItem error', error);
    throw toAppError(error);
  }
};
