import { apiClient, ListParams, Query, toQueryParam } from '../apiClient';
import {
  HandleStoreItemBidPayload,
  ICreateProfile,
  IProfile,
  IWallet,
} from './profile.types';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';
import {
  ISalesHistory,
  IPurchaseHistory,
  IStoreBid,
  IStoreItemBid,
} from './profile.types';
import { IStoreItem } from '../store-item/storeItem.types';
import { fromMemoryCore } from './wallet.wire';

const logger = createUILogger('Service:Profile');

export const getProfile = async (id: string) => {
  try {
    const { data, error } = await apiClient.get<IProfile>(`/users/${id}`);
    logger.info('getProfile response', {
      id,
      hasData: Boolean(data),
      hasError: Boolean(error),
    });
    if (error) {
      logger.info('getProfile error details', error);
      const isNotFound = error?.status === 404;
      const isNewUser =
        error?.status === 403 &&
        (error?.code === 'INVALID_CREDENTIAL' ||
          error?.code === 'INVALID_CREDENTİAL');
      if (isNotFound || isNewUser) {
        logger.warn('getProfile - profile not found or new user', {
          id,
          status: error?.status,
          code: error?.code,
        });
        return { data: null, error: undefined };
      }
      return { data: undefined, error: toAppError(error) };
    }
    logger.info('getProfile success', { id });
    return { data: data!, error: undefined };
  } catch (error: any) {
    logger.error('getProfile exception', error);
    return { data: undefined, error: toAppError(error) };
  }
};

export const createProfile = async (profile: ICreateProfile) => {
  try {
    const { data, error } = await apiClient.post<IProfile>('/users', profile);
    if (error) {
      logger.error('createProfile error', error);
      return { data: undefined, error: toAppError(error) };
    }
    logger.info('createProfile success', { id: data?.id });
    return { data: data!, error: undefined };
  } catch (error) {
    logger.error('createProfile exception', error);
    return { data: undefined, error: toAppError(error) };
  }
};

export const changeAvatar = async (id: string, avatarUrl: string) => {
  try {
    const { error } = await apiClient.put<IProfile>(`/users/${id}`, {
      avatarUrl,
    });
    if (error) {
      throw error;
    }
    logger.info('changeAvatar success', { id, avatarUrl });
    return;
  } catch (error) {
    logger.error('changeAvatar error', error);
    throw toAppError(error);
  }
};

export const getWallet = async (id: string) => {
  try {
    // Sunucuda cüzdan = memory core (iOS ile aynı uç); alan adları
    // `wallet.wire.ts`te çevrilir.
    const { data: raw, error } = await apiClient.get<Record<string, unknown>>(
      `/users/${id}/memory-core`,
    );
    if (error) {
      throw error;
    }
    const data: IWallet = fromMemoryCore(raw);
    logger.info('getWallet success', {
      id,
      usdBalance: data.usdBalance,
      usdReserved: data.usdReserved,
      mode: data.mode,
      distributionType: data.distributionType,
      pools: data.poolBalances?.length,
    });
    return data;
  } catch (error) {
    logger.error('getWallet error', error);
    throw toAppError(error);
  }
};

/**
 * Hesap silme — `DELETE /users/me` (204). Kimlik JETONDAN gelir; sunucu
 * satın alma arşivini yazar, Firebase Auth kullanıcısını da KENDİSİ siler
 * (`user.service.ts › deleteUser`: `admin.auth().deleteUser`). Eski yol
 * `/users/:id` idi; Play "Data safety › hesap silme" beyanı bu ucu gösterir.
 */
export const deleteAccount = async () => {
  try {
    const { error } = await apiClient.delete<void>('/users/me');
    if (error) {
      throw error;
    }
    logger.info('deleteAccount success');
    return;
  } catch (error) {
    logger.error('deleteAccount error', error);
    throw toAppError(error);
  }
};

export const getSalesHistory = async (
  id: string,
  { cursor, limit }: ListParams,
) => {
  try {
    const {
      data,
      cursor: cursorResponse,
      limit: limitResponse,
      error,
    } = await apiClient.get<ISalesHistory[]>(`/users/${id}/store/sales`, {
      params: { cursor, limit },
    });
    if (error) {
      throw error;
    }
    logger.info('getSalesHistory success', { id });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getSalesHistory error', error);
    throw toAppError(error);
  }
};

export const getPurchaseHistory = async (
  id: string,
  { cursor, limit }: ListParams,
) => {
  try {
    const {
      data,
      cursor: cursorResponse,
      limit: limitResponse,
      error,
    } = await apiClient.get<IPurchaseHistory[]>(
      `/users/${id}/store/purchases`,
      {
        params: { cursor, limit },
      },
    );
    if (error) {
      throw error;
    }
    logger.info('getPurchaseHistory success', { id });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getPurchaseHistory error', error);
    throw toAppError(error);
  }
};

type GetUserStoreBidsParams = ListParams & {
  query?: Query[];
};

export const getUserStoreBids = async (
  id: string,
  { cursor, limit, query }: GetUserStoreBidsParams,
) => {
  try {
    const {
      data,
      cursor: cursorResponse,
      limit: limitResponse,
      error,
    } = await apiClient.get<IStoreBid[]>(`/users/${id}/store/bids`, {
      params: {
        cursor,
        limit,
        query: toQueryParam(
          query ?? [
            {
              field: 'status',
              value: 'PLACED',
            },
          ],
        ),
      },
    });
    if (error) {
      throw error;
    }
    logger.info('getUserStoreBids success', { id });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getUserStoreBids error', error);
    throw toAppError(error);
  }
};

type GetUserStoreItemBidsParams = ListParams & {
  query?: Query[];
};

export const getUserStoreItemBids = async (
  id: string,
  { cursor, limit, query }: GetUserStoreItemBidsParams,
) => {
  try {
    const {
      data,
      cursor: cursorResponse,
      limit: limitResponse,
      error,
    } = await apiClient.get<IStoreItemBid[]>(`/users/${id}/store/items/bids`, {
      params: {
        cursor,
        limit,
        query: toQueryParam(
          query ?? [
            {
              field: 'status',
              value: 'PLACED',
            },
          ],
        ),
      },
    });
    if (error) {
      throw error;
    }
    logger.info('getUserStoreItemBids success', { id });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getUserStoreItemBids error', error);
    throw toAppError(error);
  }
};

export const getUserStoreItems = async (
  id: string,
  { cursor, limit }: ListParams,
) => {
  try {
    const {
      data,
      cursor: cursorResponse,
      limit: limitResponse,
      error,
    } = await apiClient.get<IStoreItem[]>(`/users/${id}/store/items`, {
      params: { cursor, limit },
    });
    if (error) {
      throw error;
    }
    logger.info('getUserStoreItems success', { id });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getUserStoreItems error', error);
    throw toAppError(error);
  }
};

export const handleStoreItemBid = async (
  payload: HandleStoreItemBidPayload,
  userId: string,
) => {
  try {
    // İki ayrı sunucu rotası (`.../accept`, `.../reject`); yol sabit yazılır
    // ki sözleşme nöbeti ikisini de görsün.
    const { error } =
      payload.action === 'accept'
        ? await apiClient.post(
            `/users/${userId}/store/items/bids/${payload.bidId}/accept`,
          )
        : await apiClient.post(
            `/users/${userId}/store/items/bids/${payload.bidId}/reject`,
          );
    if (error) {
      throw error;
    }
    logger.info('handleStoreItemBid success', {
      userId,
      bidId: payload.bidId,
      action: payload.action,
    });
    return;
  } catch (error) {
    logger.error('handleStoreItemBid error', error);
    throw toAppError(error);
  }
};

export const cancelStoreBid = async (bidId: string, userId: string) => {
  try {
    const { error } = await apiClient.post(
      `/users/${userId}/store/bids/${bidId}/cancel`,
    );
    if (error) {
      throw error;
    }
    logger.info('cancelStoreBid success', { userId, bidId });
    return;
  } catch (error) {
    logger.error('cancelStoreBid error', error);
    throw toAppError(error);
  }
};
