import { API_URL } from '@env';
import { useAuthStore } from '../../store/authStore';
import { ApiClient } from '../apiClient';
import { getIdToken } from '@react-native-firebase/auth';
import { ICaravanItem, ICaravanTopUp } from './caravan.type';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Caravan');

const caravanClient = new ApiClient({
  baseURL: API_URL + '/caravan',
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

type GetCaravanItemsParams = {
  cursor?: string;
  limit?: number;
};

export const getCaravanItems = async ({
  cursor,
  limit,
}: GetCaravanItemsParams) => {
  const {
    data,
    error,
    cursor: cursorResponse,
    limit: limitResponse,
  } = await caravanClient.get<ICaravanItem[]>('/items/current', {
    params: { cursor, limit },
  });
  if (error) {
    logger.error('getCaravanItems error', error);
    throw toAppError(error);
  }
  logger.info('getCaravanItems success', {
    count: data.length,
    cursor: cursorResponse ?? null,
    limit: limitResponse ?? null,
  });
  return { data, cursor: cursorResponse, limit: limitResponse };
};

type GetTopUpsParams = {
  cursor?: string;
  limit?: number;
  currency?: 'GOLD' | 'USD';
};

export const getTopUps = async ({
  cursor,
  limit,
  currency,
}: GetTopUpsParams) => {
  const {
    data,
    error,
    cursor: cursorResponse,
    limit: limitResponse,
  } = await caravanClient.get<ICaravanTopUp[]>('/topups', {
    params: {
      cursor,
      limit,
      query: currency ? `currency==${currency}` : undefined,
    },
  });
  if (error) {
    logger.error('getTopUps error', error);
    throw toAppError(error);
  }
  logger.info('getTopUps success', {
    count: data.length,
    cursor: cursorResponse ?? null,
    limit: limitResponse ?? null,
  });
  return { data, cursor: cursorResponse, limit: limitResponse };
};

export type PurchasePayload = {
  provider: 'GOOGLE';
  type: 'ITEM' | 'TOPUP';
  caravanItemId?: string;
  topupId?: string;
  receipt: string;
};

const purhaseClient = new ApiClient({
  baseURL: API_URL,
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export type AdRewardResponse = {
  rewarded: string;
};

export const claimAdReward = async (): Promise<AdRewardResponse> => {
  try {
    const { data, error } = await caravanClient.post<AdRewardResponse>(
      '/ad-reward',
    );
    if (error) {
      throw error;
    }
    logger.info('claimAdReward success', { rewarded: data?.rewarded ?? null });
    return data;
  } catch (error) {
    logger.error('claimAdReward error', error);
    throw toAppError(error);
  }
};

export const purchase = async ({
  provider,
  type,
  caravanItemId,
  topupId,
  receipt,
}: PurchasePayload) => {
  try {
    const { error } = await purhaseClient.post('/purchases', {
      provider,
      type,
      caravanItemId,
      topupId,
      receipt,
    });
    if (error) {
      throw error;
    }
    logger.info('purchase success', {
      type,
      provider,
      caravanItemId: caravanItemId ?? null,
      topupId: topupId ?? null,
    });
    return;
  } catch (error) {
    logger.error('purchase error', error);
    throw toAppError(error);
  }
};

