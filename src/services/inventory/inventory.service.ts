import { apiClient, ListParams } from '../apiClient';
import { EquipItemPayload, IHaritaKarti, ILFAGameItem, ILfaKunyeSatiri, IUserItem } from './inventory.types';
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
 * Envanter haritası — katalogun tamamı (sahip olunan VE olunmayan), her kartın bugün açık
 * kazanım kanallarıyla (Server `GET /users/:id/items/harita`). KARAR 106: LFA Classic
 * "sahip değilsin" kartı buradan okunur (yerel katalog yok).
 */
export const getEnvanterHaritasi = async (userId: string) => {
  try {
    const { data, error } = await apiClient.get<IHaritaKarti[]>(
      `/users/${userId}/items/harita`,
    );
    if (error) {
      logger.error('getEnvanterHaritasi error', error);
      throw toAppError(error);
    }
    logger.info('getEnvanterHaritasi success', { userId, count: data.length });
    return { data };
  } catch (error) {
    logger.error('getEnvanterHaritasi error', error);
    throw toAppError(error);
  }
};

/**
 * LFA künyesi — her LFA eşyasının cümlesi, motorun okuduğu sayıyla (Server `GET /users/:id/items/kunye/lfa`,
 * Blok 313). KARAR 106 S3 · 109: Classic kartın stat cümlesi istemcide kurulmaz.
 */
export const getLfaKunye = async (userId: string) => {
  try {
    const { data, error } = await apiClient.get<ILfaKunyeSatiri[]>(
      `/users/${userId}/items/kunye/lfa`,
    );
    if (error) {
      logger.error('getLfaKunye error', error);
      throw toAppError(error);
    }
    logger.info('getLfaKunye success', { userId, count: data.length });
    return { data };
  } catch (error) {
    logger.error('getLfaKunye error', error);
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

/**
 * Belirli bir item code'una sahip kullanıcının item'ini getirir.
 * Backend filter-parser query syntax'ı kullanır: item.itemCode==CODE
 */
export const getUserItemByCode = async (
  userId: string,
  itemCode: string,
  level: number = 0,
) => {
  try {
    const response = await apiClient.get<unknown>(`/users/${userId}/items`, {
      params: {
        query: `item.itemCode==${itemCode}`,
        limit: 10,
      },
    });
    if (response.error) {
      logger.error('getUserItemByCode error', response.error);
      throw toAppError(response.error);
    }
    // Backend returns { data: IUserItem[], cursor, limit }
    // apiClient may unwrap the outer envelope, so handle both cases
    const rawData = response.data as any;
    const items: IUserItem[] = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.data)
      ? rawData.data
      : [];

    const match = items.find(i => ((i as any).level ?? 0) === level) ?? null;
    logger.info('getUserItemByCode success', {
      userId,
      itemCode,
      found: !!match,
    });
    return match;
  } catch (error) {
    logger.error('getUserItemByCode error', error);
    throw toAppError(error);
  }
};
